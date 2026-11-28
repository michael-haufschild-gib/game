# Physical puzzles for The Ninth Bell

**Start with a blocked journey.** Mara wants to get somewhere because somebody or something that matters is on the other side. Show her try. Show what stops her. Give the player a way to change that condition with her hands, then let her travel through the space they changed.

In the drowned theatre, a woman waits on the far landing with a ledger under her coat. Mara leans out. The landing is a body length too low. The player puts a weight in a cradle. A rope tightens, a sluice rises, water reaches a stranded float, and the woman comes up into reach. Take the weight out early and the float stops short. By the time the ledger changes hands, the player knows both **why the lift came up** and **why Mara raised it**. This is an example for design, not a description of the current opening.

Mara has a stagehand’s ordinary range of movement. She can walk, jump a short gap, climb, crouch, swim, carry, push and pull. Put the demanding work into the machinery and the inference into the player’s hands. When the passage is clear, let Mara and the people beside her use it under their own weight.

## Read in this order

1. [Research](research.md) examines how other games teach a relationship, let a player test it, and use it to tell a story.
2. [Ten physical mechanics](ten-mechanics.md) gives each mechanic a change the player can predict, an obstacle it can remove, feedback for a mistaken attempt and a way to combine it with another mechanic.
3. [Worked puzzles for the nine circles](chains.md) starts with the shoes and the folding seat, then takes the same rules through wind, kitchens, floodwater, the printing workshop and the ice.
4. [Complete campaign puzzle revision](campaign-revision.md) follows Mara from the threshold through all 63 stations to the waking square. Use it for the proposed obstacles, her physical actions, dependencies between stations and the art and rigging each needs.

These are redesign proposals. The two diagnoses below describe the shipped game. The old puzzle book remains a record of that edition.

## Ways a path can open

Lift a barrier, roll it aside, pull it apart, burn a binding, thaw a joint, drain a flooded passage, float up to an unreachable landing, brace a failing span, clear a plume, or bring transport within reach. In the design sketch, draw Mara’s feet on both sides and draw the intervening obstacle twice: before the action and after it. If she could already walk through the first drawing, revise the scene.

## Why the opening invites random clicking

| Encounter | What the current build asks | Design decision |
| --- | --- | --- |
| I.1 Drowned Bell | The ballast opens the sluice and the water raises the register. Reading it earns the machine’s finding. The story independently requires four shoe-related contacts, including arranging the shoes, before Mara can leave. A player can correctly solve the water puzzle and still be sent back. | Give the flooded passage one material obstruction. Let the water that delivers the register also deliver a way across. Keep the shoes as evidence of Lucia’s life. A player who leaves them on the sill must be able to walk out. [Bell](../../src/circles/limbo/bell.rs) · [Shoe actions](../../web/app/game/drama/upper.js) · [Story gate](../../web/app/game/drama/drama.js) |
| I.2 The Understudy’s Seat | The lamp really projects a moving shadow. Matching the post to ink enables a touch on the seat. The seat turns and the lamp locks. The floor under the promised tread is already walkable. | Put a real drop in the missing aisle. Let the lamp reveal the underside of the working seat and let the unfolded tread carry a body. A player who recognizes the reachable grip early should be able to use it. [Lamp and hinge](../../src/circles/limbo/seat.rs) · [Walking surface](../../src/circles/limbo/terrain.rs) · [Room text](../../web/app/game/journey/script.js) |

The optional pair of satin shoes in the second room already has a reason to exist. Two costumes carry the same heel repair. The singer later explains that one performer played both parts for one fee. Keep that observation voluntary. [Costume encounter](../../web/app/game/drama/upper.js) · [Later reply](../../web/app/game/drama/echoes.js)

## Rules for authoring a room

- **Show the need before the tool.** Frame the broken crossing, the next handhold, the person stranded on it, or the paper jammed in it. A short failed reach can explain more than a paragraph.
- **Keep cause and effect in view.** On a phone, put the first grip and its first response in the same composition. When a long rope must leave the frame, show it taking strain locally, follow its travel in the normal side-scroll, and give the distant load a visible response. The player can walk back and test the connection again.
- **Give Mara the verb.** Touch a lead, then touch a cradle. Mara walks, bends, grips with both hands, carries, lowers and releases. Dragging between the same two places gives her the same intention. A swipe to look around exerts no force. An occupied hand or unreachable fitting earns a visible attempt or a glance at the missing support. Design for a single finger, a resting point between operations, and readable motion with the sound off. [Accessible alternatives to dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
- **Design the most tempting wrong move.** Specify exactly what it changes, where that change stops and what the player can infer. A half-raised gate with a taut rope gives a reason to change the load. Repeating a refusal caption teaches little.
- **Make human consequences part of the solution.** Choose who gains the crossing, what they were trying to carry, or what returning a machine to service costs them. Stage the consequence in the path the player just made. A line of dialogue can deepen an event the player already saw.
- **Use the same world state for success and movement.** A board supports a foot once both ends bear. A hull passes once it has clearance. A hatch swings once its fastener releases. Check the resulting geometry, contact or material state. Honor another configuration that creates the same safe passage. Save a torn seam, a grounded float or a half-paid-out line in that state.

## How to test comprehension

Give a newcomer the preceding stretch and an unfamiliar room on a phone. Before the first manipulation, ask where Mara wants to go and what stops her. At the first failed attempt, ask what moved and what they expect a different action to change. After crossing, ask who the passage mattered to and why. Use this in observed design tests; keep the questions out of the game.

Record the first prediction, the first deliberate correction, any object tapped repeatedly without a new hypothesis, and whether the player could actually see Mara’s hands and the response on the same screen. A slow player comparing two credible explanations is doing puzzle work. A fast player who cleared the room and cannot explain how has exposed a design problem. Repeat the test muted, interrupted at a stable intermediate state, and with a player who tries a physically valid shortcut. Playtime only becomes evidence toward the nine-hour goal once discovery and sustained interest have been observed in actual play.
