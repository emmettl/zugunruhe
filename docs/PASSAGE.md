# Dusk to morning

`/passage.html` is a rough test of one idea for a complete Zugunruhe: a single
tagged stork carries the day, and the radar multitude carries the night. It
covers 15:40 UTC on 4 September 2018 to 11:30 on the 5th. The page is not linked
from the shared navigation. The Night page and every other study are unchanged.

## What is joined

Hansi, one of the fifteen storks in [A thread of passage](MIGRATION.md), flew 277 km
on 4 September, spent the night east of Lyon and left at about 08:30 UTC. That is the
night already prepared for [A night in passage](NIGHT.md). The radar cannot identify
species, and nothing here suggests that the two records are causally connected.

`node scripts/prepare-hansi.mjs` copies 63 retained fixes, unchanged, into
`data/processed/hansi-september-4.json`.

- Gold points are recorded positions. The light moves in a straight line between
  fixes at most two hours apart, which is an interpolation.
- There is no fix between 20:00 and 02:00 UTC. The light holds its last position
  and opens into a dashed ring; the label reads "no position since 20:00".
- Radar light is absent before 18:00 and after 04:30 UTC. Its fade from 04:00 is
  authored, not a measurement of birds landing.
- Island and close-view exposure are raised for this page, equally for all stations.
  Brightness should not be compared with the Night page.

The camera looks north-east throughout, so the stork approaches and the first
radar light appears behind it. Pace, chapters and sound balance are authored in
`src/passage-model.js`. Playback runs for about three minutes and hurries through
04:30–08:00, when Hansi is still. Daylight follows the sun's calculated position.

## The question to answer by watching

Does one still point beneath the moving field make the night feel larger? If so,
the opening (the meaning of the word), the full day's flight and the final pull
back into the season are worth building around it.
