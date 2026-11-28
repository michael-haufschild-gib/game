# Mechanics

This is how the rebuilt game plays: what the player's hands do, the physical systems that answer, how the night's testimony and the Roll work, how the story is presented, and how the game tells the player what happened. It replaces the ten mechanics in [docs/mechanics/ten-mechanics.md](../mechanics/ten-mechanics.md) with six systems and one signature verb, and adds the services the playtest showed were missing. The 118 stages that use these systems are in [stages/README.md](stages/README.md); the engine side is in [engine.md](engine.md).

This is a text concept. Numbers in it (holding forces, thresholds, sizes) are starting points for greybox, not tuned values.

## Design rules

1. **Every obstacle has a cause in the story, and Mara wants what is past it.** The flood, the theatre's machinery as it was left that night, the city's paperwork or Mara's own limits put it there. A person, a record or a place waits on the far side, and the solve hands them something specific ([stages/README.md](stages/README.md#the-rules-every-stage-keeps)).
2. **One new rule per stage.** A stage may combine rules the player already has, and adds at most one ([the schedule](stages/README.md#when-each-rule-is-first-taught)).
3. **Cause and effect in one view.** If the camera cannot hold both, a visible tension, a travelling pulse or a peephole inset connects them. Walking alone never connects them.
4. **The simulation is the puzzle.** Thresholds are physical (a weight, a level, a tension, an irradiance), never a hidden order of taps. Solutions are latched by physical catches (a pawl, a cleat, a wedge), not by fractional acceptance.
5. **Every failure shows what moved, where it stopped and what is holding it.** The same words never describe two different states.
6. **Mistakes are cheap and recoverable in the world.** Ratchets, catch trays and in-world resets come first; undo is the backstop.
7. **No timers, no stamina, no death.** Water and weather set pace and mood.
8. **Nothing operable is painted.** Painted scenery never shows brass, rope or props that look operable. Everything that can be touched is a cut piece with a lit grip.

## Controls

The player has four input verbs. What each does depends on what Mara holds.

| Verb | Touch and mouse | Keyboard | Gamepad | Meaning |
| --- | --- | --- | --- | --- |
| **Move** | Press and hold on the floor: Mara walks toward the finger and stops on release. A tap walks to the point | A/D or arrows; W/S on ladders and stairs | Left stick | Walk, climb a ladder or stair |
| **Take / set** | Tap an object in reach (or near it: Mara steps to it at once) | E | A | Pick up one thing, hang it on a hook, set it in a socket, put it down |
| **Work** | Drag along the axis of what Mara holds | W/S or arrows while holding | Right trigger (haul, push, turn) and left trigger (ease, pull back) | Haul or ease a line, turn a crank, push a wagon or wing, aim a lamp |
| **Make fast / let go** | Release near a pin, cleat or pawl to make fast; tap "Let go" to let go | Space / Q | B / X | Belay a line, engage a pawl, leave a lamp where it is |

Rules for the feel:

- **Response starts within one frame.** Reach animations last at most 250 ms. Mara works from where she stands whenever the grip is within arm's reach; she never walks off to act on something already in reach.
- **Work is continuous.** While a finger drags a line, the line moves 1:1 in world units, with a ratchet click every tenth of a metre where a ratchet exists. The rope's slack, sag and tautness show at all times. Nothing waits for the finger to lift.
- **Panning never carries.** Dragging empty scenery pans the view; it never picks up or unloads a part.
- **A drag can be abandoned.** Returning the drag to its start before release cancels it.
- **Accessible equivalents.** Every drag has tap equivalents: once Mara holds a line, two paper tabs, **Haul** and **Ease**, appear beside her hand, each at least 44 CSS pixels; each tap moves one step and a long press repeats. Hold-type actions can be set to toggle. Analog triggers are never required. Sensitivity is adjustable.
- **One thing in hand.** Mara holds one object or one line at a time ([puzzles.md, current build](../design/puzzles.md)).

## The signature verb: change the scene

The house's painted scenery is real scenery: drops on battens, borders, and wings in carriages that run in slots under the stage. Mara can **fly a drop out** (haul its line), **slide a wing** (push its carriage or run the windlass that drives every carriage at once) and **lower a gauze**. Behind every painted scene is the real drowned house: timber, water, machinery, people of the night. The iron curtain is the master instance of the verb.

- A painted drop always reads as painted: flat, framed by its batten, slightly swaying, with a visible edge and the light catching its weave. The painted plates of the current build become these drops.
- Flying a drop out is never cosmetic. It reveals a route, an apparatus, a light source or a figure.
- The last stage of every act is a scene change the player performs in view: a trap, a chute, a bridge or a shaft takes Mara down, and the scenery of the next department flies, sinks or slides in around her.
- In the epilogue the verb is reversed: Mara strikes each act's drops on her way up, letting them down to lie flat.

## The six systems

Each system lists the quantities the simulation keeps, what the player sees, the typical mistake and its recovery, and what persists on reload.

### 1. Line and weight

The core of the game. Lines run from a pin rail over head blocks and loft blocks to battens, sandbags, traps, lamps and the iron.

| Element | Behaviour | What the player sees |
| --- | --- | --- |
| Line | Fixed length; may go slack; carries tension | Catenary sag when slack; straight, creaking and catching a specular line when taut; a pulse runs from hand to load on each haul step |
| Sandbag | A weight that hangs on a line or hook | Bag swings; the line takes it with a visible jolt |
| Head block, sheave | Changes direction; a little friction per sheave | Wheel turns; turns are counted by a painted mark on the cheek |
| Tackle | Moving blocks multiply force and divide travel (2, 3 or 4 parts) | More rope comes through Mara's hands for the same lift; the parts at the moving block are countable |
| Pin and cleat | Holding force grows with turns: one turn holds about 6.6 times the pull in Mara's hand, two about 43 times (capstan equation, friction coefficient about 0.3) | Each turn is drawn as a separate loop; too few turns and the line creeps, the pin squeaks and the paper scorches |
| Brake | Holds the iron and other heavy sets; Mara releases or holds against it | Lever angle, a shoe on the drum |
| Pawl and ratchet | One-way motion on windlasses and drums | Click per tooth; lifting the pawl lets it run back |
| Drum and shaft | One shaft, drums of different diameters: moves several pieces at once at fixed ratios | Every connected wing and border moves together |
| Mara's weight | Holding a line and stepping off a gallery edge, Mara becomes a counterweight | She descends as the load rises |
| Belt and idler | A belt drives a drum only while a weighted idler keeps it tight | Belt slips and flaps when slack; the drum stops |
| Friction strap | A strap with a turn round a roller holds it back while another roller winds | Paper or line comes off tight and even; without it, loops spill |
| Grab | A grab on two lines: one closes its jaws, one lifts | Jaws open or shut at a glance; a grab lifted open comes up empty |
| Rollers | Round poles under a heavy flat load; the last one moves to the front | The load rolls while three poles carry it and tips when only two do |
| Sledge on ice | Almost no friction under the runners or Mara's feet | A pull with nothing fixed slides Mara toward the load |

Mara cannot lift a load heavier than her pull by hand; the line simply does not move and she leans back against it. That is a static fact, not a stamina meter: the answer is a tackle, a counterweight or her body.

Mistakes and recovery: a bag too light takes up the slack and stalls the load halfway, visibly; a dropped bag falls and rolls back down the rake to its starting sill; a line made fast with too few turns creeps down until more turns are added. **Persists:** turns on each pin, which pins hold which lines, bag positions, line lengths at rest, belt tension, pawl states.

### 2. Water

The drowned house has real levels. Water lives in chambers (stalls, gallery steps, tank, cistern, kitchens, river) joined by sills, pipes, sluices, gates and weirs.

- **Levels equalize** through every open connection; volume is conserved. Discharge visibly slows as the levels draw together, so the throw of a jet is the gauge.
- **Gates and doors** stay shut while the water on one side pushes them, and give at the same point whether the player fills the low side or drains the high side.
- **Floats and hulls** ride the level. A boat's trim follows where weight sits on it; its freeboard at bow and stern is drawn as a waterline the player can read.
- **The wave machine** (turning rollers) and the river door push floating things along.
- **Troughs and gutters** carry water downhill along their slope; tilting one sends the flow to its low end.
- **Weirs** divide one flow between two outlets by the height of their sills.
- **Float gauges** move a pointer up a painted scale as a float in a pipe rises.
- **Air in a tank** lifts a hull; two tanks must be balanced to lift it level.
- **Tide marks** stay on the walls at the height of the flood night: a constant reference.

Mistakes and recovery: opening the wrong sluice floods a dry route; it drains back once the sluice is shut and the low chamber's drain is opened. Nothing drowns. **Persists:** chamber volumes, gate and sluice positions, boat positions and loads.

### 3. Air and sound

- **The wind machine** (a slatted drum under canvas, cranked) makes a draft whose strength follows crank speed. Drafts move cloth, paper and smoke along corridors and tubes.
- **Hung cloth divides drafts.** A drop flown in between two openings separates their air.
- **Speaking tubes** join exactly two mouths. Elbows can be turned to route a tube; a cloth damps a mouth. A sound travels at a visible pace along the pipe as a pulse in a ribbon tied at each mouth.
- **The bell** swings as a pendulum. It can be struck, damped by a hand, water or ice, and counted. Its natural period is what makes an early stroke detectable.
- **The weather machines** (wind machine, thunder drum or sheet, rain box) mask sound when they run.
- **A draft needs a way in and a way out.** Closing either stops it.
- **Warm air rises.** Smoke and paper rise over heat; a flue draws when its damper is open and the room has an inlet.
- **Steam** follows open valves; a boiler with every valve shut lifts its safety weight and vents.

Every sound that carries evidence has a **silent twin** the player can see: a ribbon pulse, a paper tongue, dust on a horn membrane, a stroke tally, a trembling of the bell's rope. A muted session can solve everything.

**Persists:** routes of tube elbows, damping cloths, machine states.

### 4. Light and shadow

The house is lit by oil lamps: fixed wall lamps, lamp battens on lines, a chandelier, and the working light Mara can carry and set on any hook or stand. Light here is a gameplay quantity, and the simulation decides it.

| Element | Behaviour |
| --- | --- |
| Lamp | A source with a size, a direction (a hood or tin reflector) and a strength; can be raised, lowered, hung, aimed or shuttered |
| Opaque piece | Casts a shadow; shadows project onto cloths and walls |
| Paper, gauze | Transmits part of the light: punched holes and pressure marks glow when lit from behind |
| Painted gauze (transparency) | Opaque when lit from the front, transparent when the scene behind is brighter than the front ([Scrim](https://en.wikipedia.org/wiki/Scrim_%28material%29)) |
| Coloured glass slip | Tints light passing through it |
| Reflecting glass | A pane at an angle shows a lit figure hidden in a side box as if it stood on the stage, when the hidden side is brighter than the stage |
| Water | Shifts what lies under it by depth (refraction) |
| Raking light | A source at a low angle shows relief: indentations, engraving, the pressure of a pen |
| Tin reflector, mirror | Turns a beam; two turn it round a corner. A mirror also rights reversed writing and type |
| Clear curved ice | Concentrates light to a bright point at one distance |
| Lamp heat | Focused light warms what it falls on: ice thaws, paste softens, paper dries; too close, it scorches |
| Moving shadow | A shadow that sweeps across a figure's line of sight makes them turn |

Rules: a receiver changes state only past a clear threshold with a margin either side, so a flickering edge never flips it back and forth. The picture shows a lit receiver the same way on every device and quality setting: a night figure inks in, a gauze clears, a relief stands out.

**Persists:** lamp positions and aims, shutters, glass positions.

### 5. Matter

Each object has a few material states, changed by named causes rather than a general chemistry grid.

| State | Caused by | Seen as |
| --- | --- | --- |
| Wet / dry | Water contact; drying near warmth | Darkened colour, drips, ink running |
| Swollen | Wet timber over time | Boards meet; drawers stick |
| Warm / cold, frozen / thawed | Lamp heat, braziers, ice contact | Steam, frost flowers, ice clearing |
| Shrunk | Dry warmth on swollen timber | A seam opening a finger's width |
| Wrung | Pressure from a mangle or press | Water streaming out |
| Scorched | Heat too close | A brown edge that stays |
| Pasted / lifted | Damp paste softens; heat dries it | A sheet's corner lifting |

**Persists:** every state on every object.

### 6. Scenery and traps

Wagons and wing carriages in grooves, traps raised by counterweight from the cellar, bridges, levers and beams, braces and wedges, and the iron curtain on its own counterweighted line with a brake. Levers and beams follow moments: weight times distance from the pivot, including where Mara stands on a beam.

**Persists:** positions of every carriage, trap, wedge and brace.

## The night and its testimony

Everyone who was in the house that night appears as a grey card figure, always visible at low contrast ([story.md](story.md#the-house-below-and-who-is-in-it)). Light makes them readable:

- A night figure **inks in** when the light falling on it passes its threshold: colour, sound and detail return.
- If it stays lit for one full loop, its few seconds of the last minutes play through, and an **evidence slip** appears in the Roll: what was seen, where, when relative to the ninth stroke, and by whose eyes.
- Some loops make sense only as a shadow: lit from the right side, the loop's shadow falls on a cloth where its gesture can be read.
- Night figures never bear loads, hold doors or solve anything. Moving a lamp away fades them back to grey; their loop resumes from where it was.

Shades (Silvio, the officials, the certifiers) are separate: full figures, desaturated, casting no shadow. They talk.

## The Roll

Lucia's second copy, the page the city skipped. It is the player's deduction ledger. The content of each line is in [puzzles.md](puzzles.md#the-roll).

**Structure.** Eighteen lines, one for each ticket stub in Pia's paper orchestra. The usher's seating plan (recovered in 1.6) prints the **seat** on each line. The player fills two slots:

- **Name**, from the names Mara has heard or read so far, or **name unknown**.
- **Fate**: taken off by boat, came ashore, or lost.

Under each line, the evidence slips that mention that seat are pinned automatically, each with its source ("seen by the usher", "Ada's deposition", "the kitchen's meal slip"). Provenance is shown, never a slot to fill.

**Entering.** Tap a slot, then choose from the list; or tap a slip, then tap a slot. Drag works as an equivalent. On a phone the Roll shows one line at a time with the line's slips below it.

**Confirmation.** Whenever three lines are correct, they confirm together. The first confirmation is a scripted pair in 1.7. Confirmation is sombre: a low note, the counted figures turn their heads to look at Mara, and Pia's hand draws a face on the corresponding paper players. A wrong line is never marked individually. The last correct line confirms alone when no other line is open. Mara's own provisional heading, *LUCIA CROSSED*, stays on the page in her hand until she strikes it in 8.9.

**Honesty rules.**

- "Name unknown" is correct where the evidence places a person but cannot name them. The usher teaches it in 1.7: "I punched her ticket. I never asked her name."
- Over-claiming is wrong: a name the evidence does not support counts as an error, like any other.
- Official certificates (the rescue list, the brass plates, the blank summary) never establish a fate on their own. Witnesses who stood at the place do.
- No slip comes from a person who never stood where it describes ([story.md:11](../design/story.md)).

**Never a gate.** The Roll never blocks travel. Each act's descent is a physical scene change. At the end the press prints confirmed lines and prints every other line as "present, name unknown" ([story.md](story.md#the-ending)). Ada's and Neri's lines are fixed by Ada's deposition in 5.7.

**Evidence lint** (run on the content, see [engine.md](engine.md#content)): every line's name and fate are supported by at least two independent slips, or by one slip plus an elimination; every slip's author stood where it describes; no certificate alone establishes a fate; every confirmation group a player could reach has more than ten thousand combinations.

## The prompt book

Hints are a book Mara carries. In O.3 Silvio hands her his prompt book: "You'll want the cues." Until 6.10, its notes are in his hand; after he closes the lid of his box, new notes appear in Mara's own marks: drawings and a few letters, because she can barely write. In Act 7 the book is silent: Mara knows this machinery better than anyone. In 9.11 the player can page back through every cue of the journey, and the last page is blank.

- **Asked for, never pushed.** Opening the book gives one tier for the current sub-goal: (1) a line naming the goal ("The landing is a body too low"); (2) the relationship ("Her weight's fall is the landing's rise"); (3) an engraved plate of the room's apparatus with lettered parts and the one joint that matters circled; (4) the sequence ("Hook the bag at A; haul at C until the pawl at D clicks").
- **No cost.** No currency, no penalty, no record against the player. Pages stay in the book to reread.
- **Not for the Roll.** For the Roll, the book only says where evidence about a seat can be found, never the answer.
- **Optional nudge.** A setting (off by default) lets the book's corner lift when the player repeats the same action three times with no change in the simulation, or after two minutes with no new state.

## How the story is presented

The game is close to a visual novel told through a side-scrolling physics puzzle game. The story is carried by these parts, all of which sit apart from puzzle feedback.

### Surtitles and the script log

- **Surtitles.** Spoken lines appear on a paper strip lowered above the stage on two lines, as an opera house shows its surtitles. Each line is set in the speaker's hand: Silvio's elegant prompter's script, Neri's long even lettering, Remo's rough capitals. Untranslatable speech shows as "…" (the basket woman in 1.5).
- **Pace.** A line stays until the player moves on or the speaker's next line comes. No line advances on a timer while the player's hands are busy.
- **Optional words.** Some lines are offered as a choice for Mara, such as "I'd have done the same" in 5.3. Choosing one, or saying nothing, changes what is said and never where the story goes. There are no branches.
- **The script log.** Every line heard is kept in a script Mara carries, in order, with the speaker and the stage. The player can reread it at any time.

### Reading

Mara can barely read. That is a rule of the world, not of the interface.

- **Silvio reads for her** until 6.10. When he is gone, writing she finds shows as shapes until the player works it out: letter by letter in a mirror (8.2), by lining two halves on registration pins (8.6), or under raking light (8.8). Each letter is drawn as Mara's finger traces it.
- **She writes one word without help,** MARA, taught in 1.8. In 1.4 she writes LUCIA CROSSED letter by letter as Silvio spells it, and in 8.9 she copies LUCIA from Lucia's own hand.

### Memories

Seven stages are memories of the sisters' kitchen: 1.8, 3.8, 4.9, 5.8, 6.7, 8.7 and 9.7. Something in the present sets each one off.

- They are warm and dry. Paper is slightly yellowed, there is no water anywhere, and Lucia is fully seen. Nowhere else in the game is she.
- Each has one simple verb: draw a letter, cut an egg, hold still, shut a door, trim a wick, strike a word through, sit at a table. None can be failed.
- Each ends by returning to the present in the stage where it began. 9.7 is the exception: it lasts as long as the player wants, and only the player ends it.

### Silences

Some stages have nothing to solve: Silvio's silence in 6.10, sitting on the boards in 7.11, the names in E.3. They still have a verb (stay, walk away, ask again, move along the lip) and they never time out. Twice the night plays itself whatever the player does: the brake in P.3 if the player waits, and the iron in 7.6.

### Costume and the body

What Mara wears falls away act by act, and the record stays on her puppet: her cap is lost in the fall in 2.12; her apron stays by Neri's stove in 3.2; her gloves stay on the steelyard's beam in 4.10; her shoes stay in the passage mud in 5.12; her sleeves tear on the brake and a rope burn rings her right wrist in 7.9. In E.3 she puts on Lucia's shoes. The objects she leaves stay where she left them and are found again in the epilogue.

### The way down

The acts go one way. Each act ends with a scene change that takes Mara lower, and nothing brings her back up until the epilogue. Within an act she can walk back to any earlier stage of it. The save keeps the act and stage, every object's state and the Roll.

## Undo and reset

- **Undo** reverts the last settled action in the current room: a placement, a haul, a lever throw. **Reset room** returns the room to its state on entry.
- Both revert machinery only. Evidence slips, Roll entries and story beats stay. Irreversible story actions are marked before they happen and are excluded.
- In-world recovery remains the first design choice; undo exists so a player never has to brute-force their way back.

## Feedback

The playtest's biggest losses came from feedback that did not match the state. The rebuilt game derives all feedback from the simulation.

| Tool | What it does |
| --- | --- |
| **Live caption** | After each settled action: what moved, where it stopped, what holds it. "The cradle took the bag and stopped a hand short; the line is slack." Recomputed whenever the governing state changes; never carried across a room boundary. Every object has one canonical noun |
| **The limit the simulation reports** | Every machine reports what limits it right now (a slack line, an engaged pawl, a gate held shut by water, a lamp too low). The caption and the glance use the governing limit |
| **The glance** | When an action stalls, Mara's head turns to the limiting part and a chalk circle is drawn on it, fading after 1.5 s (fixed with reduced motion). It names physical state only, never the next action |
| **Spike marks** | While Mara carries something, every place in the room that accepts it shows a chalk cross |
| **Rim-lit grips** | Only the part of a piece that accepts a touch catches the working light with a cut-edge highlight |
| **Sound grammar** | The rope creaks with tension, pins squeak when lines creep, ratchets click per tooth, water's sound follows discharge |
| **Story text apart from feedback** | Story lines use their own typographic channel and a reread log in Mara's coat; feedback never overwrites a story beat |

A content test fails when two different simulation states in the same room produce the same caption.

## Camera

- Each bay is framed as a proscenium. In portrait, the tall frame shows flies above, the stage and the cellar below; landscape shows more width.
- When Mara grips a line, the camera frames her hand, the load and the limiting part together. If they cannot fit, a **peephole**, an oval cut in the paper proscenium at the screen edge on the load's side, shows the load live.
- Mara and Silvio never stand in front of a readout. The chapter title follows Mara's position, not the camera's.
- A camera move that the player did not cause lasts under a second and never happens during work.

## Accessibility

- Every cue has at least two channels: seen and heard. Clue sounds have captions with a source glyph and direction.
- Separate sliders for music, voices, effects and clues; caption size; reduced motion (no flutter, no camera shake, fixed chalk marks).
- **Working light contrast mode**, also enabled from `prefers-contrast`: scenery muted to dim sepia, apparatus paper-white with an ink edge, people warm ochre; the line Mara holds and its load share one colour-blind-safe colour plus a stripe pattern; key elements reach 7:1 contrast.
- Operable grips reach at least 3:1 against their surroundings in a blurred greyscale frame (a check on every room).
- Colour is never the only signal: coloured glass slips also differ in pattern.
- No timed input, no rapid input, no required hold.

## Vocabulary

Player-facing words are functional: line, weight, pulley, pin, trapdoor, wing, drop, gauze, lamp, glass, crank, brake. Historical names (chariot and pole, drum and shaft, transparency, *ombres chinoises*) appear only in the prompt book's engraved plates and in flavour text, and are never needed to solve anything. "Undo" and "Reset room", not stagehand jargon.

## When each rule is taught

The 61 physical rules arrive one at a time across the 118 stages. Where each one first appears, and where it returns, is in [the rule schedule](stages/README.md#when-each-rule-is-first-taught). By act:

| Act | Rules first taught there | Systems mostly in use |
| --- | --- | --- |
| Opening | Haul and make fast; counterweight; brake; a block redirects; her own weight | Line |
| 1 | Light inks in the night; a weight lifts a sluice; lamp heat dries; batten height; light behind paper; brace and wedge; drums on one shaft | Line, light, water |
| 2 | Drafts; cloth divides drafts; two lines level a piece; water as weight; reflectors; easing with turns; damping; belts; equal weight and the pawl; routing tubes | Air and sound, line |
| 3 | Troughs; levels; swelling; a moving shadow; weirs; the tackle; wringing; shrinking | Water, matter |
| 4 | Floats; the lever; the steelyard; equal arms; the hollow weight; friction on a roller; moments on a floor | Scenery, line, water |
| 5 | Waves; trim; mooring; sluice currents; two currents; the float gauge; air tanks; gates at equal levels; the water network | Water |
| 6 | Flues; raking light; mirror reading; the reflecting glass; light through water; rollers | Light, air |
| 7 | Coloured light hides its colour; the lamp on a track | Line, light: everything combined |
| 8 | Steam and paste; registration; the grab | Matter, light |
| 9 | Hooded heat; ice; the ice lens; the pendulum | Light, matter |
| Epilogue | None | Line |

The services arrive one at a time: the prompt book in O.3, undo in 1.2 (the first line that can be let go wrongly), the Roll in 1.6 and its first confirmation in 1.7, the script log with the first spoken line in O.1. The opening has no undo, because nothing in it can go wrong beyond recovery and the night must play as it did.

## What this replaces in docs/mechanics

| Earlier idea | Now |
| --- | --- |
| Ten mechanics ([ten-mechanics.md](../mechanics/ten-mechanics.md)) | Six systems plus the scene-change verb. "Tearing a seam" becomes paper registration and damp paste; "rolling load" lives in scenery and traps; "heat, thaw, burn" becomes material states |
| Every station a blocked path | Kept and made stricter: every obstacle has a cause in the story, and someone waits past it |
| 63 stations, 45 to 75 minutes per circle | 118 stages in nine acts of twelve, plus an opening and an epilogue: about five minutes a stage for a slow player and a little over ten hours in all. Estimated, to be measured |
| Acrobatic motion only for props ([research.md](../mechanics/research.md)) | Kept: Mara's one embodied feel is the line; traversal is never a challenge |
| Questions kept out of the game | Kept: the glance names state, never the next step |
