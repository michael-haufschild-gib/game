# Fire behind the grate

The working stove and kiln need a small source of light inside the masonry. The same hot gas that a player sees through the mouth should illuminate a nearby rim or sleeve. A turn of the draught should move both. Closing the feed should leave the last charge burning before the aperture goes dark.

Nguyen, Fedkiw and Jensen separate unburnt fuel from rising hot products. Their three-dimensional simulation tracks a flame front and models expansion, buoyancy and radiance. A stove-mouth view can retain the distinction between fuel and heat with a much smaller calculation. [Physically Based Modeling and Animation of Fire, SIGGRAPH 2002](https://graphics.stanford.edu/~henrik/papers/fire/)

Each fixed tick admits a packet of vaporised fuel over one of three seams in the bed. The bed takes time to warm or run down. A packet carries its remaining fuel, heat, amount and two velocity components. Mixing consumes fuel and releases heat. Hot packets rise faster, lose heat to their surroundings and move sideways under the supplied draught. Neighbouring packets inherit some of the same disturbance as they leave the bed. With the supply closed, the bed and the gas already above it cool separately.

The simulation projects the packets into a 40 × 48 aperture, largest where warm products have spread. Overlapping packets contribute optical depth and temperature. An amber-to-cream curve approximates the visible emission of hot soot. Expansion within a three-dimensional incompressible flow, flame-front geometry, detailed chemistry and spectral colour would require a different solver. The surrounding masonry, pot and ironwork remain the renderer’s occluders.

The renderer reads straight RGBA8 pixels from top to bottom. Light position, extent and power come from the alpha-weighted brightness of the finished print. Measuring the actual visible sample keeps a leaning flame and its light on the same side of the grate. Exhaust is a separate upward heat flux measured near the top lip.

| Native interface | Meaning |
| --- | --- |
| `hearth_reset(slot, seed)` | Clear the bed and print. Restart that slot’s deterministic fuel distribution and advance the texture revision. |
| `hearth_install(slot, seed)` | Reset behind the surveyed stove opening for this slot. The grate, pots and log stack intercept a measured fraction of each cell. |
| `hearth_step(slot, seconds, feed, draft)` | Feed runs from 0 to 1. Signed draught runs from −1 to 1, with positive to the right. A positive feed supplies burning fuel to a cold bed. |
| `hearth_pixels(slot)` | Borrow the fixed RGBA8 print. Recreate JavaScript typed-array views after Wasm memory growth. An invalid slot returns a null pointer. |
| `hearth_width()`, `hearth_height()` | Width and height in pixels. |
| `hearth_read(slot, 0…4)` | Mean brightness across the whole aperture, centroid x/y and half extents x/y. Positions and sizes are fractions of the aperture. An extent is twice the corresponding weighted standard deviation, capped at half the aperture. |
| `hearth_read(slot, 8)` | Full radiance inside the stove before the fittings screen it. This lights the lining and colours the copper. |
| `hearth_read(slot, 5…7)` | Normalized exhaust heat, monotonically increasing print revision and active flag. A cold slot with no requested feed can skip stepping. |

Six independent slots share one scratch image. Each has a fixed ring of 72 parcels and a fixed pixel buffer. Stepping accumulates fractional time at 36 Hz and admits at most six ticks after an interrupted frame. The accumulator weights the supplied fuel and draught by their duration. A short charge between display frames therefore counts toward the next tick and keeps that slot active. The solver develops one print per batch of ticks. Cold resting slots leave their revision and empty print untouched. These are workload bounds. Handset elapsed time must be measured in the integrated renderer.

The native acceptance compares the returned centroid, extents and power against independently accumulated brightness from the RGBA8 buffer. It follows a closed feed through residual heat, complete cooling and relighting, and compares matched fires under opposite draughts. Low and high presentation cadences must return identical pixels for the same seed and elapsed simulation.
