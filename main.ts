// Today's News in One Image ($5 user bounty): a 1024x1024 newspaper front
// page for Sunday 6 December 2026, drawn by draw.py (PIL) and verified here.
// Node 22, standard library only, no network. The program copies the
// verified entry.png beside this file into the output directory, byte for
// byte, and refuses anything that is not a whole 1024x1024 PNG under 1 MiB.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1048576;
const SIDE = 1024;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function fail(why: string): never {
  throw new Error(`entry.png rejected: ${why}`);
}

const here = dirname(fileURLToPath(import.meta.url));
const png = readFileSync(join(here, "entry.png"));

if (png.length > MAX_BYTES) {
  fail(`is ${png.length} bytes, over the 1 MiB cap`);
}
if (png.length < 8) {
  fail("is too short to be a PNG file");
}
for (let i = 0; i < PNG_SIGNATURE.length; i++) {
  if (png[i] !== PNG_SIGNATURE[i]) {
    fail("does not start with the PNG signature");
  }
}

// Walk every PNG chunk after the signature: the first chunk must be IHDR
// carrying 1024x1024, no chunk may run past the end of the file, and the
// last chunk must be IEND with nothing after it. A truncated or padded
// file is rejected instead of being copied.
let pos = 8;
let width = 0;
let height = 0;
let sawIhdr = false;
let sawIend = false;
let chunks = 0;
while (pos + 8 <= png.length) {
  const len = png.readUInt32BE(pos);
  const type = png.toString("ascii", pos + 4, pos + 8);
  const dataStart = pos + 8;
  const dataEnd = dataStart + len;
  if (dataEnd + 4 > png.length) {
    fail(`chunk ${type} runs past the end of the file`);
  }
  if (!sawIhdr) {
    if (type !== "IHDR") fail("first chunk is not IHDR");
    width = png.readUInt32BE(dataStart);
    height = png.readUInt32BE(dataStart + 4);
    if (width !== SIDE || height !== SIDE) {
      fail(`is ${width}x${height}, not ${SIDE}x${SIDE}`);
    }
    sawIhdr = true;
  }
  if (type === "IEND") {
    sawIend = true;
    if (dataEnd + 4 !== png.length) {
      fail("bytes follow the IEND chunk");
    }
  }
  chunks++;
  pos = dataEnd + 4;
}
if (!sawIhdr) fail("has no IHDR chunk");
if (!sawIend) fail("has no IEND chunk");
if (pos !== png.length) fail("trailing bytes after the last chunk");

// CRC-32 (IEEE) table, built once: verify every chunk's stored checksum, so
// a corrupted chunk cannot pass as a whole PNG.
const CRC_TABLE: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table.push(c >>> 0);
  }
  return table;
})();

function crc32(buf: Buffer, start: number, length: number): number {
  let crc = 0xffffffff;
  for (let i = start; i < start + length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Second pass over the same chunks: the stored CRC covers the chunk type
// plus its data, so a flipped bit in either is caught here.
pos = 8;
let checked = 0;
while (pos + 8 <= png.length) {
  const len = png.readUInt32BE(pos);
  const type = png.toString("ascii", pos + 4, pos + 8);
  const stored = png.readUInt32BE(pos + 8 + len);
  const actual = crc32(png, pos + 4, 4 + len);
  if (stored !== actual) {
    fail(`chunk ${type} has a bad CRC`);
  }
  checked++;
  pos = pos + 8 + len + 4;
}
if (checked !== chunks) fail("chunk count changed between passes");

// Whole, verified: write it to the output directory, byte for byte.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
