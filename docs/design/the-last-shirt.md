# The last shirt

Lena borrowed Irene’s walking stick in the weighing house. The knee she bends for her work fitting cane seats has swollen. She needs room for one foot in front of the other when the deck rolls. Irene has washing to take home and only two hands. At the end of either actual crossing Lena puts the stick back into Irene’s working hand. The basket scrapes the stair as the two of them leave. This is where their part in the theatre used to end. [The counter and the two landings](the-place-bought-twice.md)

One of the things in the basket was Irene’s husband’s work shirt. The body is narrow, the sleeves far too long for her. Three indigo threads run down its front. She darned the nearest cuff in blue because she had just used that thread on her stick loop. It has become the one piece of washing she never quite gets dry. There can be something undignified about touring a theatre with a dead man’s underwear. She picks a stray hair off it and flicks it a considerable distance. Lena laughs through her nose. They have been going to the same washhouse since before either of them married.

## From the hot archive to the abandoned sink

At the far end of the high library in room 37, the patched cuff creeps out of Irene’s basket. Irene sets down the weight, puts her stick against her elbow and catches one wrist of the shirt. The other trails down the planks towards Mara. Lena is already holding the damp middle against her forearm. Mara can take the trailing cuff or pass these people by. Reaching the same work with a historical save gives the two women no invented journey. They appear when the earlier return of the stick has actually taken place.

Mara can now walk with the cuff in her hand. Irene holds the opposite end. Lena carries the middle, where the wet linen has its weight. They slow at the real crossing. If Mara stops they let out the folds and stand over their own feet. They can reverse, let the cuff back into Lena’s hand or meet again after Mara has done some other work. Pulling away faster than the two women can get over a ledge lets the cloth slip. The other women keep it. There is no contested person to chase and no crossing depends on this offer.

The painted galleries pass continuously from the library into the registry in room 38. A raised landing rises just inside its entrance. Lena puts the middle over her bent arm while her free hand catches the rail. At the other side of the registry the gallery descends towards a sealed stone sink. The three women and the same blue repair cross the second join into room 39. The sink rail stands in the west bay before the open catch. Silvio’s chair, his sighting fan and the two physical water marks keep their own places.

Irene rinses the frayed neck with the water already in the shirt. She presents her own shoulders to the collar. Lena lifts the short piece of bent cane normally tucked into her basket. Neither pulls at the garment while Mara is choosing what to do. The one loose collar can be presented to either offered hand. Giving it to Irene lets her pass her arms through the overlong sleeves. She makes two deep rolls at the wrist, stops at the old blue patch, and puts her weight on her own stick. Giving it to Lena lets her run the bent cane through the two cuffs. The shirt hangs beneath it like an old-fashioned laundry sling. The first hand to reach it is Irene’s free one. Two small parcels go in where the man’s chest used to be. Neither choice requires Irene to explain what the shirt meant.

## The first thaw

Much later, room 56 has a flat sill east of the deep ice pair. The shirt is there only after the women actually finished that work. With the sleeves rolled, a blue elbow leans across the sill and Irene wipes meltwater off the place where the next person will put a hand. With the cane threaded, they lower the striped sling beyond the lip, Lena lifts its handle and Irene takes two small wet bundles out one at a time. The old patch turns in the light in both endings. Their work makes no entry on Lucia’s roll. There is a long stretch between the shut archive sink and this thaw during which neither woman appears.

The archive remembers their work at its sink. The ice shows its use after a winter. People in the former scene still have their feet on its stones when Mara turns back. There is no quick transfer of a body from the archive into the next visible room. The later scene is a separate appearance across several circles.

## Physical continuity

Two resident bodies reuse the main traversal solver for the existing decks, gripped ledges, gaps and slopes. The shirt follows those hands, including the step from 37 to 38 and the second join from 38 to 39. Its wrist points and heavy lower body are simulated between supports. Each local projection of the garment draws the appropriate piece of the same global mesh. The returned stick, the centre hold, the hanging cuff, the committed destination and the state of either late task survive a save in the middle of the walk. Contact with the cloth, a hand and a piece of cane remains available by tap or keyboard. A player can pass, turn back, or finish any original apparatus without taking on the washing.

The new linen comes from one original cutout painting of the open shirt, the two folded sleeves, the basket and the finished sling. The three indigo stripes remain in each print. The same printed faces and coats that appeared by the relief seat walk through these galleries. When the cuff changes hands, the close, low wet-linen recording from the scullery returns. When Lena threads the cane, a soft wooden creak recalls the folding seat. These sounds come from the occupied hand or sill and fall silent while the women stand.

## Where the work lives

| Part of the scene | Source |
| --- | --- |
| Both women walking the existing archive floor, catching the high lip and saving their feet | [Washer bodies](../../src/physics/traverse/washer.rs) |
| Giving up the free wrist, stopping at the sink and making one permanent choice | [Washing](../../src/circles/heresy/side/last_shirt/washing.rs) |
| Upper holds, wet lower folds and contact with the real stage floor | [Linen](../../src/circles/heresy/side/last_shirt/linen.rs) |
| The collar, shoulder and bent cane on the same physical side stage | [Touch fittings](../../src/circles/heresy/side/last_shirt/station.rs) |
| Drawing the two women, their earlier clothes, the striped shirt and the two winter actions | [Performance](../../web/app/circles/06-heresy/lastshirt/paint.js) |
| Working the original relief seat, picking up the cuff, walking and passing the collar | [Rehearsal](../../web/app/circles/06-heresy/lastshirt/rehearsal.mjs) |

## Verification

The native crossing test follows the same two bodies through both gallery joins. It observed each woman enter the climb on the high stone lip. Saving during each climb restored her handhold and foot height within 0.02 stage units. At least one low fold caught a vertical edge and only passed as tension lifted the cloth. Submitting the first crossing to a checkpoint with the wrong physical frontier was rejected. The second case leaves the cuff with Lena, takes it back in person, drops the collar away from both offered supports, then works both endings and both loads at the ice sill. Both tests passed in the serial `cargo test --locked --test lastshirt -- --test-threads=1` run.

The four alpha-cut photographs total 85,310 bytes. The loose shirt is 385 × 234, Irene’s worn shirt is 165 × 212, the hamper is 180 × 107 and the cane sling is 215 × 170.

Both packaged walking cases passed through the public guided-input controller. The portrait run in Chrome at 390 × 844 crossed both joins and touched both endings, with zero browser or WebGPU errors. The first photograph showed Lucia’s old mark obscuring the shirt at the sill. When the women are present, Lucia’s spoon and shoes now stay together at the east end of her kitchen. The repeated portrait shows Irene wearing the rolled blue cuff in one ending and the parcels lying in the cane sling in the other. The rest of the kitchen still goes dark when Mara gives up the light. [Across both joins and at the sill](../../logs/polish-20261128_001726/evidence/irene-and-lena-through-the-archive.webp) · [At the climbing lip](../../logs/polish-20261128_001726/evidence/at-the-lip-in-the-archive.webp)
