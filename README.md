```
MOTION STUDIES 006
ZUGUNRUHE
The sky moves as Europe sleeps
``` 

# Introduction/Manifesto

THis is part of the Motion Studies series, using the motion studies technologies, frameworks and visual grammar.
It is an attempt to create beautiful, insightful or surprising visualisation of the migration of birds. 
It will start with looking at European birds, showing their flow and seasonality. 
Where it makes sense the data can be augmented with simulations of flocking behaviour but the maxim is: interpolated, never fake. 

Murmurations, the interplay of light and motion. 

But it must start somewhere.  With the data; without the grounding in reality it tells us little about the world.

# Sound Design

Part of this is to show the flow via sound in addition to light, to help the viewer connect to the flow of the visuals and the mood. 
It is anticipated that some of these techniques may flow back to the other projects (in particular Gleislicht) as a way to "hear the city". 
The driftbox engine used in gleislicht is a jumping off point but I forsee new realtime generative music whose mood and sounds are rather different. 

The current studies now include an optional first soundtrack, **Confluence with
softer twinkles**, rendered with the Driftbox rack. Use the speaker button beside
the timeline. The music keeps its own pace while the visual scene is paused,
scrubbed or explored. [Soundtrack and controls](docs/SOUNDTRACK.md) ·
[Listening experiments and direction](docs/AUDIO-DIRECTION.md).

# Plan of commencement

There are three different strands: 
- Visual concepts, grammar and flow
- Data. What can be had, how, and whawt would be interesting to present?
- Sounds. How can we build an emotionally satisfying connection between the visuals and the mood? 

# First local study

The **Layers** prototype uses three nights of processed radar estimates from
Memmingen, near Lake Constance. Fifteen altitude bands become translucent colour
fields: altitude determines colour, density determines brightness, and estimated
velocity guides an illustrative flowing texture. The study supports orbiting,
altitude selection, night comparison and a shared playback clock.

```sh
npm ci
npm run dev
```

Use Node 26 (`nvm use`) and npm 12.2.2. Open the local URL printed by Vite. `npm run build` creates the static client. Run `npm test`, then the build and `npm run test:browser` (after `npx playwright install chromium webkit`). Shared dependencies pin published alpha.31.
The current studies are published on both hosts linked below.

[Data provenance and reproduction](docs/FIRST-STUDY.md) ·
[3D representation and controls](docs/LAYERS.md)

This initial study is preserved as [Study 01 — Layers](studies/README.md), with
a frozen runnable build and a source archive. Future iterations can branch from
that snapshot. The root app remains the editable working copy.

The second study, **Archipelago**, is at `/network.html`: 37 radar
profiles over curved Western European terrain, with a 100 km oblique viewpoint,
wider camera presets and an explicit altitude-exaggeration comparison.
[Representation and controls](docs/ARCHIPELAGO.md) ·
[Network investigation](docs/NETWORK-STUDY.md).

Archipelago is now preserved at `/studies/02-archipelago/`, with a frozen build,
source archive and checksum manifest. **Study 03 — Continent ablaze**, at
`/continent.html`, joins the observed region into continuous flowing altitude
layers. [Spatial model, controls and validation](docs/CONTINENT.md).

Sea also has a first [cloud-cover comparison](docs/CLOUDS.md): hourly ERA5 weather on the same 4–5 September 2018 clock, with total, low, middle and high cover.

# Hosting

[Motion Studies host](https://motionstudies.app/zugunruhe/) ·
[GitHub Pages](https://emmettl.github.io/zugunruhe/) ·
[Deployment workflow and rollback](docs/HOSTING.md)

The same verified artifact goes to both hosts, with all current studies
and both frozen snapshots included. `npm run preview:hosted` checks the built
site under its production `/zugunruhe/` prefix.

The fourth study, [Currents](docs/CURRENTS.md), opens at `/currents.html`: persistent
luminous paths integrated through the radar-derived velocity field, with deterministic
timeline scrubbing. Sea remains available as the previous continuous-field study.

The first continuous journey, **A night in passage**, is at `/night.html`: one
clock carries the view from Memmingen through the archipelago into the estimated
sea. [Night selection, itinerary and controls](docs/NIGHT.md).

**Dusk to morning**, at `/passage.html`, is an unlinked test that joins one tagged
stork's recorded evening, roost and departure to the same radar night.
[What is joined and what is authored](docs/PASSAGE.md).

**Birds and air**, at `/air.html`, follows regional bird and wind fields across
Swiss-adjacent Europe across three contrasting nights in September and October 2018.
[Data, interpretation and controls](docs/REGIONAL-AIR.md). The original three-night
Memmingen comparison remains at `/air-station.html` ([notes](docs/AIR.md)).

**A season of nights**, at `/season.html`, is a local spatial sketch: drift through
nightly veils of light, with altitude rising through their colour and calendar time
extending into the distance. Explore year/spring/autumn windows at 37 stations.
**Across places** gathers the selected night onto a geographic map; choosing a
radar or **Through this place** unfolds its season around the same anchored veil.
Returning to geography retains the date reached among the nights.
The original data calendar, with nightly columns and selectable four-hour traces,
remains at `/season-data.html`. Missing observations stay missing in both views.
[Seasonal coverage, interpretation and reproduction](docs/SEASON-NIGHTS.md) ·
[Potential avenues for future studies](docs/POTENTIAL-AVENUES.md).

**Of a feather**, at `/flock.html`, is the first individual flock simulation:
420 birds with local neighbour interactions, banking turns, flapping and gliding.
Watch from outside, follow one bird, or fly among them with a gently turning camera.
Optional traces reveal individual paths; a mouse or touch disturbance introduces
a local response. Click or tap to sound a note and startle nearby birds. **Listen**
tries a provisional soundtrack whose activity follows the flock’s agitation.
This is an explicitly simulated study in an imagined setting.
[Behaviour, camera and research notes](docs/FLOCK.md).

**A thread of passage**, at `/migration.html`, follows recorded journeys of fifteen
white storks from July to September 2018. Sparse glints reveal individual GPS
observations. Hold a position, follow a bird, or unfold its geographic route into
calendar time and latitude. This excerpt extends from Europe into Morocco;
recording gaps remain open. [Data, interpretation and reproduction](docs/MIGRATION.md).

## Soaring — Borrowed sky

At `/soaring.html`, twenty simulated white storks climb in drifting thermals and
make individual decisions to leave. As lift fades, they search without a thermal
map and can follow companions that find rising air. Follow a bird, travel with the rising air,
reveal lift and flight traces, or listen to a provisional score shaped by climbing
and departure. This authored study is separate from the recorded migration data.
[Flight rules, research and controls](docs/SOARING.md).

Development targets Node 26 and npm 12.2.2. Shared Motion Studies packages are pinned to 1.0.0; `npm run check:stack` validates the adopted baseline through `@motionstudies/tooling`. Edition-specific data, boundary and publication checks remain local.
