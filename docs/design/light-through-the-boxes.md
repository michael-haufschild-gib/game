# Light through the boxes

The bell has been calling the lower gallery for much longer than anyone will admit. A woman with a torn indigo cuff draws her shutter back and leans over the sill. In the high box farther along, her son hears her board scrape and draws his a little later. Both look down. Their hands come away and the openings narrow again. The small box between them has a board with the same three vents. Nobody puts a hand through it.

Mara can see the two of them again without pulling the bell. When she walks beneath the boxes her footsteps reach the near listener first. Each hand follows its own board, and the edge of the board decides where the warm spill falls. From down in the canal the light appears to move sideways. Naming the uncounted row later in Limbo earns one permanent change here. A blue bobbin holds the third shutter ajar. The occupant is still missing. [The three openings](../../web/app/scenery/practicals/boxes.js) · [Record of the lower row](../../web/app/game/journey/world-frame.js)

## The view from the water

The apertures register to the raw photograph of the original theatre and inherit its floor and water transformation. The first and last openings are sufficiently different in scale that the hands have different cuts. Each box has a sloped lintel, a vertical edge and an oak board with three little vents. Clipping against the measured frame keeps the worker, her sleeve and the turning wood inside the building.

Closing the board removes some of the clear area. The surviving area sets the emitted power, its centre sets the apparent lamp position, and its second moment sets the width that gives a moving hand its penumbra. The spill and the reflection therefore move together when only one board opens. The other boxes still light the wall. Inside the reservoirs the local slope of the actual free surface bends each ray through the air–water boundary. The width between neighbouring rays determines how much light reaches each strip on the wet timber. [Aperture moments](../../web/app/scenery/practicals/boxes.js) · [Canal reflection](../../web/app/engine/shaders/passes/water.wgsl) · [Caustics](../../web/app/effects/water/refraction.js)

The design follows the distinction between an emitter’s extent and the portion visible from a shaded surface. Each stage lamp uses a small fixed sample pattern across the cutout planes. This is a bounded direct-light approximation for a mobile stage. The original paint retains its authored ambient shading. [PBRT, Area Lights](https://pbr-book.org/4ed/Light_Sources/Area_Lights) · [PBRT, Light Sampling](https://pbr-book.org/4ed/Light_Sources/Light_Sampling)

## Survey of the route

All sixty-four original paintings have a registered source, including the waking street. Each directional opening has a measured apparent extent and a local slope towards the deck in the picture. Where several visible openings explain different pools of light, each has its own colour and position.

| House | Fittings that change the view |
| --- | --- |
| Limbo | Three waiting boxes, a cold torn roof over a warm shell footlight, the narrow grille, a sconce and a broad fanlight. |
| Lust | A long opening under the gauze, tallow on the west wall, a rose and a separate casement, then a cold light across the departing gauze. |
| Gluttony | An open range and a separate roof above the first kitchen, the bakehouse, two small lamps east of the grate and three glazings in the next bay. |
| Greed | The roof light across the balance, an oculus, a cash-box light and a low assay fire. The open roof has a different direction from the clerestory. |
| Wrath | The mill's hot-coloured distant opening and its independent sun; three separate slits on the lock wall and a low lamp by the quay. |
| Heresy | The red grates and dark archive give way to a low votive and a high lancet that throws a different light across the inspector's work. |
| Violence | A distant furnace, a torn sunlit cloth, and a live grate under a separate roof opening. A wall lamp catches Mara farther along the iron. |
| Fraud | Printing-shop windows of different proportions. At the disputed proof the light comes from the exterior casement on the extreme right. The bright paper on the wall receives that light. |
| Treachery and daylight | The little warm kitchen and the cool ice are independent. After the press costs Mara the kitchen, only the ice lights that bay. The slit at the last press opens out into the broad diffuse light of the street. |

The colour of transmitted daylight does not determine its heat. Scarlet glass can cast an orange patch across a white cuff. Open flame, hot iron and fuel drive the local cinders and the rising smoke. Someone standing in front of the light in a dusty shaft interrupts how much of its colour reaches the smoke. [Original fittings](../../web/app/lighting/apertures.js) · [Moving cutout shadows](../../web/app/engine/shaders/stage/light.wgsl) · [Transport of warm air](../../web/app/engine/shaders/smoke/flow.wgsl)

## Material and sound

The keeper’s head, her son, two separate forearms, the perforated board and the blue wound bobbin were painted for this encounter with ImageGen. Each piece is cut separately and projected into its own part of the original architectural opening. ElevenLabs supplied the oak shutter recording. The brief called for worn timber drawing across a felt rebate, one hollow thumb tap, low mids around 220–360 Hz, a soft onset and a short decay. A physical opening of each occupied door plays its own scrape at its own position. A still open shutter stays quiet on resume. [Cut-paper catalogue](../../web/app/scenery/practicals/keepers.js) · [Shutter recording](../../web/assets/audio/boxes/oak.mp3) · [Physical sound cue](../../web/app/scenery/practicals/shutter-sound.js)
