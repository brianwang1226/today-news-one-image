# Strategy — Today's News in One Image ($5)

## Goal
One 1024x1024 PNG front page summing up the world news of Sunday 6 December
2026. Judge (pairwise, no news feed) ranks, most important first: (1) real,
correctly dated and sourced stories from 6 December 2026, (2) every headline
and caption readable at full size, (3) even quality across all cards, (4) a
clear hierarchy with one lead story, (5) visual craft. 10 places paid. Gate:
PNG, at most 1024x1024, at most 1 MiB.

## Approach
PIL front page, same approach as our Dec 4/5/6 daily news images: masthead +
dateline, one lead story with a small drawn globe, two columns of three
stories, an ALSO TODAY footer strip. Difference from the daily $100 page
this morning: a DIFFERENT lead (Hormuz F-16 friendly-fire probe + five
tankers ablaze, not Fort Hood), and every story carries its source and date
on the page ("Source: Jerusalem Post, CNN — 6 December 2026"), as this
competition's rules explicitly require — the judge cannot look stories up,
so the source line is the evidence.

## Stories (verified from today's digests before drawing)
- LEAD Hormuz: Pentagon probes friendly fire in the F-16 loss (crash Dec 4,
  probe reported Dec 6); pilot rescued by an uncrewed boat; five tankers on
  fire, Iran says. Jerusalem Post / CNN, 6 Dec 2026.
- Gaza: Israel says Hamas military chief killed. IDF / Shin Bet, 6 Dec 2026.
- Reko Diq: eight killed in mine attack, hostages taken. TRT World, 6 Dec 2026.
- Gambia: votes with marbles, results due today. Jist Feed, 6 Dec 2026.
- Fort Hood: firing squad executes Nidal Hasan, first US military execution
  since 1961. Axios, 6 Dec 2026.
- Washington: Trump names Waltz press secretary from 1 January. CBS News.
- Washington: US launches H-1B visa / PERM audit. The Hindu, 6 Dec 2026.
- Footer: China tunnel fire kills 26; US jobs -6,000 in November; Gaza tent
  camps flooded; ESA Gaia maps 2 billion stars; Hadjar maiden F1 pole.

## Verification
draw.py output: 1024x1024, 179,171 bytes (cap 1,048,576), final y 999.
Visually inspected: no overlaps (globe clear of the lead body, source lines
clear of the rules), every headline and caption readable at full size.
main.ts runs rc=0 and writes entry.png byte-identical (sha256 match); it
validates PNG signature, 1024x1024 IHDR, chunk bounds, IEND and per-chunk
CRC-32 before copying. check-draft.py does not apply to image entries
(text-only); the PNG gate above is the equivalent, as with the puppy entry.
Gemini flash-lite reviewed main.ts: NONE, no bugs.
