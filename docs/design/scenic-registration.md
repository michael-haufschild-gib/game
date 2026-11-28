# Footings and waterlines

The actors and apparatus use a 960 × 540 stage. A performer standing on its ordinary deck has feet at 423. The still, downstage water rests at 465. In the original paintings a court balcony stands at 353, the causeway in *Rope Across the Faces* sits at 370, and the stage covered in blue ice at scene 61 sits at 468. Pasting these paintings directly behind the same actors puts some feet inside masonry and leaves others hanging above it.

The readings cover the 63 apparatus stations and the waking square. For each painting the footing lies just behind the front lip, on the surface that could take a shoe. A second reading follows the contact between masonry or wood and its reflection in the 28 wet scenes. The last seven frozen floors and the square have a solid underside. Recesses under an actor can still hold water when the physical terrain calls for it. The full ordered readings are in [registration-data.js](../../web/app/scenery/plates/registration-data.js).

## Placing painted and physical scenery

Pass original, unwarped stage coordinates to `rawToWorldY(scene,x,y)`. Convert a native image pixel to stage coordinates with `960 * pixelX / nativeWidth` and `540 * pixelY / nativeHeight` first. A light mounted at source (67,315) in the new mill valley moves with the wall. The two wheel axles there use (225,294) and (774,345). Geometry tied to the native simulation, including a foot on a step, a sling, the floating ferry and the full-viewport interactive water, already has world coordinates.

Every mapping is continuous from the original roof through the marked deck and water (where present) to the bottom. It preserves the horizontal coordinate and the complete extent of the original. Five horizontal marks follow irregular banks at x = 0, 240, 480, 720 and 960. Two examples are the sloping ash shoulder in scene 42 and the lumpy crumbling causeway in scene 43. A level, hard-edged floor has a single mark. Chipped stone or a loose paper fringe may still extend beyond the footing. In scene 13 the balustraded upper balcony supplies the footing. The recesses and piles under it remain visible below.

Registration happens once on decoding, at the native WebP dimensions. Both renderers consume that same photograph. It is divided into nonoverlapping native integer pixel rectangles. On a shaped margin, subdivisions follow changes in height and limit midpoint error to ⅛ source-stage unit before destination rounding. The middle 84% of each plate uses its original horizontal projection. Only the two outer wings extend into the theatre overlap. The two photos share a smoothstep fade in the 36.48-unit overlap, with the original high-frequency detail retained in both wings. On Canvas a cached narrow strip supplies that fade.

The eight revised practicals are the amber gallery box (0), small candle (9), copper range fire (16), red mill window (29), oil lamp in the oval niche (36), clerk's candle at the low wall (38), right-hand furnace (44), and the forger's high window (53). Window light retains its painted aperture as the source.

## What can move behind the front plane

The following survey distinguishes visible material and offers attachment points for animation. These are descriptions of the source art. The presence of a category here does not assert that a simulation already drives it.

| Scenes | Material visible beyond the ordinary downstage water |
| --- | --- |
| 0–6, Limbo | 0 has torn borders and reflected gallery fire. 1 hangs a slack gauze beneath the ruined roof. 2 has a loose textile corner at the left light shaft. The breaking wave in 3 is a painted flat on a wheeled wagon. 4 has a genuinely flooded brick arcade beyond the front causeway. The rear is dry in 5 and 6, with theatre curtains above and water below the boards. |
| 7–13, Lust | 7 stretches broad crimson cloth across open sky. In 8 the loose curtains flank the hoist. 9's receding acoustic shells are rigid, with one small lit wick at floor level. 10 and 11 have broad, translucent suspended gauze, fringes and colored air. 12 has layered cloth wings. At 13 the balcony and undercroft are solid, with loose tabs hung overhead. |
| 14–20, Gluttony | 14 and 15 have furnace air and low smoke. 16 has steam among hanging copper vessels. 17 has window-lit flour or dust. 18 has a broad second body of water under three dark culverts, behind the causeway, with a concentrated reflection at right. 19 has hanging black mourning cloth. The decorated folds high in 20 belong to the scenery. |
| 21–27, Greed | Loose valance in 21, left furnace and dust in 22, cloudy light in the broken upper windows of 23. The ropes and pulley frames in 24 and 26 hang from points in the structure. The office screen in 25 is dark polished timber. Dust and open sky show through the broken hall in 27. |
| 28–34, Wrath | 28 has an open winding marsh and a narrow red reflection. 29 is a distant winding river between the cliffs of the clean mill valley. 30's pale blue space is a misty hall above the arches. 31 has water extending under the rear piles. 32 has wet dark masonry and spray lower down. 33 has a reed-fringed marsh around the old gazebo. The high wall and hanging wash in 34 stand above the front water. |
| 35–41, Heresy | 35 has smoke at the open tomb and a heavy crimson surround. 36 to 39 have dust in directional shafts. The blue-green central recess in 39 is stone. 40 looks out to a clouded valley with a crimson lower drape. 41 has dry wheels, lattice and a curtained opening. |
| 42–48, Violence | 42 has a separate, winding luminous red channel descending the back valley. 43 has airborne ash between burnt branches and a distant red fireline. 44 has hanging canopy scraps, a right-hand furnace and local flame. 45 hangs loose fragments of cloth above the brake. The converging passage in 46 is dry behind the deck. 47 has a red flooded reach receding behind the timber piles. 48 has dark air, cut stone and a high lamp. |
| 49–55, Fraud | 49 has loose paper stock. 50 suspends a broad painted print. The open surface of the right-hand ink vat in 51 catches a thin, warm reflection. 52 hangs folded sheets with free corners. 53 has fixed mirrors and painted flats. 54 has a lit niche. 55 brings the archive into ice, with suspended sheets and fine frost in pale air. |
| 56–63, Treachery and the square | 56 and 57 have solid fractured ice. The zigzag in 58 crosses a hard frozen lake, and its bright fissure recurs in reflection. 59 hangs frost-covered fabric. 60 has blue frost in a shaft on the flat floor. 61 is a translucent cracked ice wall. 62 has fine falling frost in a stone hall. The dry public square at 63 has paper at the feet, foliage aloft and pale morning air. |

## Rehearsal

The dual-renderer check runs from the ordinary local game server, decodes every original WebP, and samples the production `plateAt` shader and the Canvas compositor across all 63 adjoining pairs. Each readback spans the footing and water datum. It also compares a small photographic color patch under every original practical against its registered position. Set `NINTH_BELL_EVIDENCE` to a folder when running `node tests/browser/run-stage.mjs registration` to retain the survey sheet.

The contact sheet places the original on the left of each cell and the registered version on the right, with the same central crop. Short gold marks identify the chosen footings. Blue marks identify the front waters. Both views contain original photographic pixels. This is a scenery alignment study; actor locomotion and the moving native heights are exercised in the gameplay rehearsals.

[View the photographed registration sheet for all 64 sets.](scenic-registration.webp)

Using the installed WebP dimensions, the largest difference between an analytical marked height and a rendered band boundary was 0.345 stage units, at x = 300 on the ash bank in scene 42. This measures rasterization against the selected marks. A torn cloth hem or an irregular stone joint can extend several pixels beyond the chosen footing in the original art.

Chrome read back 128 × 108 pixels per adjoining pair across the deck and canal. The largest mean RGB difference between the GPU and Canvas composites was 1.16 on an 8-bit scale, at scenes 1 and 2. Of the 64 sampled gallery practicals, scene 21 had the greatest original-to-registered patch change, 3.14 in a single 8-bit channel.
