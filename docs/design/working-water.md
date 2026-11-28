# Water in the working vessels

The Drowned Bell’s feeder and inspection well, the Limbo gauge pair and its late cork pit used one scrolling sine. Both sides of Wrath’s lock and the printer’s ink bath reused it. The two curtain float tanks and the counterweight reservoir moved highlights independent of volume. The bronze and iron test glasses, Heresy’s refraction jar, the kitchen dishes and the nursery and fullery vats had rigid surfaces. These are separate bodies of liquid. A tug on the cork cannot shake the feeder, and dipping a proof strip cannot move an idle tank in another circle.

For an open vessel, the machine’s stored volume or displaced waterline gives its mean height. Seventeen columns carry local free-surface elevation and sixteen interior faces carry horizontal velocity. The closed walls transmit no flux. Equal and opposite changes of height leave the machine’s stored mass intact. Local speed follows the square root of gravity times depth. Smaller timesteps keep propagation below one column per update in narrow glasses. Drag dissipates the motion after the object stops. [Clawpack, *The shallow water equations*](https://www.clawpack.org/riemann_book/html/Shallow_water.html)

A real change in stored volume acts where the feed or outlet enters. Native float, sample, ladle, skimmer, hull and proof-strip positions determine immersed cross section and its movement. Acceleration of a carried vessel transfers momentum to its own contents. Machines that already calculate displaced volume, notably the casting test, retain their own mean. A moving object in a fixed-volume bath can displace its water locally and raise its mean. Free-surface displacement decays independently of the stored puzzle state. Restoring a checkpoint reconstructs the mean from the saved machine. The small, short-lived ripples restart at rest.

The foreground canal and upstage river keep their own two-dimensional solvers. Ash Wood’s through-pipes and gauge tubes display its network’s actual flow and head. The nursery and fullery’s open vats receive independent waterlines around their moored punts. Cold kitchen memories, sealed weights, dry bowls and printed representations retain their own materials.

## Open vessels by location

| Place | Open water | Local driver |
| --- | --- | --- |
| I.1 | Supply tank and inspection well | Sluice discharge, lead, floating register |
| I.5 | Upper and lower gauge chambers | Signed difference in level across the submerged connection, moving hook and boot |
| I.7 | Cork pit | Feed, cork, ballast and the pit’s drain |
| III.1 | Rain-catch bowl | Fraction of the gathered stream landing in the moving bowl |
| III.2 | Density sample cup | The relabelled sample settling in its water |
| III.3 | Perforated balance cup, receiving trough, ladle pot | Spout, draining beam, delivered ladlefuls and submerged scoop |
| III.4 | Hearth pot in Ada’s kitchen | Skimmer entering and leaving the broth |
| III.5 | Skimming trough | Two individual mouth streams, waste outlet, skimmer and passing oilskin |
| III.6 | Three charity bowls, plus the copper and deep can behind them | Each bowl’s collected volume, sliding its rim, dividing the cooks’ broth |
| IV.1 | Carried copper and deep can | Position and acceleration of each can along the graded route and its own remaining load |
| IV.2 | Bronze and iron test glasses | Water displaced by each weight, its insertion, settling and withdrawal |
| V.5 | Both sides of the lock, plus the rescue can on its corresponding path | Signed equalizing current, two floats, crossing hull and carried broth |
| VI.5 | Refraction jar | Tap, drain and the water depth through which the light passes |
| VII.3–4 | Nursery and fullery vats | Branch water volumes and delivered current, moored or departing punt |
| VII.5 | Two curtain float tanks | Supply, communicating volume and individual shoes |
| VII.7 | Feeder counterweight tank | Bypass discharge and fill |
| VIII.3 | Printer’s proof-strip bath | Two strips entering, moving through and leaving the fixed-volume bath |

## Light on the submerged boards

The drowned bell's two tanks are lined with wet oak. Its fastenings are just visible at a low water level. In the deeper tank the boards disappear into green-brown water. Adjacent rays from the gallery light pass through the normals of the native free-surface samples, using an air-to-water refractive ratio of 1/1.333. The distance between the rays determines how much light reaches each strip of submerged wood. Where two rays cross, the lit strip narrows to a point and opens again deeper down. The surface profile, changing level, lamp bearing and depth each have their own effect. [PBRT, specular reflection and transmission](https://pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission)
