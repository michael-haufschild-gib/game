# The Ninth Bell · guide to the game

Mara used to work the fly rail above a municipal theatre. During a flood the ninth bell meant that the lower gallery was empty. She heard it and lowered the iron curtain. A year later the city is still reading its list of rescues in the square. Her sister Lucia’s name is missing. The player guides Mara back through the building to find out who was still below when the bell rang.

## What the player does

This is a single-player, continuously side-scrolling physics puzzle for a phone or desktop browser. Pull the cord on the title, then touch a place on the boards. Watch Mara go there, shift her weight and stop. Touch the ballast and then its tackle. Watch where she puts her feet and when the line actually takes the load. The water and what it uncovers explain what to do next. These first moments teach the contract for the whole game. The player gives an intention. Mara has to perform it in the world.

The scenic model is an eighteenth-century paper theatre. The camera can see the cut edge, the hinge of a puppet, the grain in a painted balcony. The lamp, wet cloth, water surface and the person who blocks a beam all occupy the same working space. A carried light should uncover a witness’s hand and cast its shadow across something the player can recognize. The touch target must stay at that hand as the camera moves. *Limbo* is a reference for the weight, silhouette and legibility of an action. *This War of Mine* is a reference for how a side view can hold several people’s lives in the same frame. This theatre has its own cast, operations and ending.

## The journey, including the ending

There are seven primary findings per circle and a waking square beyond them. The unit used for streaming and saving is a span of stage. Mara walks through its boundary and can return through it. A puzzle may occupy the foreground while another person works above her, below her or further down the street. A discovery can give the player a reason to go back to an earlier witness.

| Circle | What Mara learns and what the player has to see |
| --- | --- |
| I · Limbo | The seating plan omits an occupied row. Raised water, chalk, the real bench feet and the girl’s paper orchestra establish where the missing people sat. |
| II · Lust | A voice can reach the wrong listener. Changing wind, speaking tubes and recorded strokes makes the apparent voice of Lucia a question the player can investigate. |
| III · Gluttony | Counting meals and feeding people gave different answers. Water, sieves, kitchen scraps and raking light recover a ration record. Ada served people below after the bell. |
| IV · Greed | Access to the crossing was bought. An empty scale, Neri’s bowls, a second account and the cabinet borne on a man’s shoulder expose its price. |
| V · Wrath | Witnesses on opposite sides of the flooded stage could hear different things. Moving a ferry and recovering Ada’s deposition establish where she spoke. |
| VI · Heresy | The official signal was early. Passing light through soot and reconstructing the cue makes Silvio, the dead prompter accompanying Mara, answer for his hand on the bell. |
| VII · Violence | Mara lowered the iron. She has to work its machinery with the gallery in sight. Making a crossing for the people here still leaves the shadow of the old curtain in place. |
| VIII · Fraud | An edited copy can look more authoritative than the record it erased. Paper registration, wet ink, reflected writing and impressions expose what Lucia actually recorded. |
| IX · Treachery | There is one light for the little kitchen in which Lucia still seems alive and the press that can print her record. Mara frees the press. Lucia’s last repetition ends. Mara and Silvio sign their own acts. |
| The square | The recovered names go into living hands. Ada stops the clerk at her husband’s name, pronounces it herself and reads on. Mara sits down to listen. The player can remain in daylight. |

The circle order, descent, rivers and frozen ending borrow from Dante. The people and the municipal flood belong to this game. Give suffering a specific object and a consequence. A person who keeps setting a place for someone who drowned says more here than another figure writhing in the distance. Preserve moments when two people share work, make a joke or help someone across. Their loss needs a life the player can recognize.

## Where to work

| If the job concerns… | Read first | Then open |
| --- | --- | --- |
| Plot, cast, clues, reversals and ending | [Manuscript](design/story.md) and [storyboard](design/storyboard.md) | [The people in hell](design/the-people-in-hell.md), [resident work](design/resident-work.md) and the particular station’s design note |
| Touch, character verbs, physics, fair failures and puzzle authorship | [Puzzle direction](design/puzzle-direction.md) | [Original 63 stations](design/puzzles.md) and their Rust apparatus, painted fittings and guided-journey tests. [Proposed campaign puzzle revision](mechanics/campaign-revision.md) for the next edition. |
| Cutouts, hand animation, parallax, practical light, cast shadows, god rays, airborne matter, water or sound | [Art direction](design/art-direction.md) | [Scenic registration](design/scenic-registration.md), [live water and light](design/live-water-and-light.md) and [airborne matter](design/airborne-matter.md) |
| Rust, Wasm, JavaScript, WGSL, frame timing, input, persistence or fallbacks | [Runtime architecture](engineering/architecture.md) | [Technology and physical models](design/technology.md), [build and focused checks](tooling.md) |
| Duration, difficulty or a player getting stuck | [Pacing and observed play](design/pacing-dramaturgy.md) | [Unassisted visit notes](../logs/polish-20261128_001726/third-player.md) and the local report from `window.ninthBellPlaytest()` |

## What is playable and what still needs evidence

The packaged game includes all nine circles, their 63 primary machines, the square, a save on the same browser origin, a WebGPU presentation and a Canvas fallback. The circle sampler lets a tester enter a later environment immediately. It grants the prior crossings for that sample. Narrative returns from an actual continuous playthrough depend on what Mara did and whom she met.

At least nine hours of engaging first play for a reasonably experienced puzzle player is the design goal. The minute estimates in the puzzle book are budgets. The campaign rehearsal already knows the solutions and advances the simulation programmatically. An unbriefed agent using the browser reached Breadline in Circle III after about 4h37m across seven visits, on earlier builds. It identifies where players understood an action, where they were searching for a target and where they chose to stop. A full first-time human playthrough, feedback from physical handsets and sustained performance measurements on those handsets are still needed. Add time by giving the player another inference, relationship or consequence to discover. Repeated walks and opaque targets spend time without delivering that experience.
