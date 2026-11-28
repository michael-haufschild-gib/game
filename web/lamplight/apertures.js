// One opening per original 960 × 540 painting. Width and height are
// half extents on the backcloth. A sunbeam's slope is dx/dy towards the deck.
const pane=(w,h,slope,tint=.36)=>({size:[w,h,slope,.10],tint,heat:0});
const glow=(w,h,tint,heat=0)=>({size:[w,h,0,0],tint,heat});
const grate=(w,h)=>glow(w,h,1,1);
const wick=()=>glow(1.5,3,1,1);

export const openings=[
  // Waiting boxes, shell footlight, shutter, transom, grille, sconce, fanlight.
  glow(16,20,.87),glow(11,12,.92),pane(13,20,1.30,.66),pane(76,19,-1.28),
  pane(11,24,1.36,.27),wick(),pane(33,19,1.42,.06),
  // Torn gauze, casement, tallow, rose, veil, shaded lamp, blue landing.
  glow(16,5,.91,.35),pane(21,30,-.7,.45),wick(),pane(57,51,-.85,.71),
  pane(13,25,.96,.42),wick(),pane(31,26,.78,.04),
  // Copper range, bakehouse, fire grate, four glazed bays, mouth, lancet, porch.
  grate(46,30),grate(29,24),grate(27,16),pane(32,62,.57,.52),
  pane(19,38,-1.35,.79),pane(15,76,.40,.64),pane(16,28,-1.49,.57),
  // Weighhouse lamps, north light, oculus, amber clerestory, cash box, assay fire, roof.
  glow(8,15,1,.34),pane(20,58,.84,.44),pane(62,29,-.54,.26),pane(16,43,.21,.65),
  glow(6,9,.9,.22),grate(23,9),pane(27,21,-.63,.48),
  // Distant ironworks, mill window, clerk's light, culvert, lock arches, gate, customs lamp.
  glow(22,12,.96),glow(12,14,.95),pane(24,36,-1.06,.56),pane(25,15,.94,.44),
  pane(14,47,-.90,.69),pane(13,22,1.04,.48),glow(7,9,.98,.34),
  // Braziers, chapel slit, archive, low votive, high grating, colonnade, fly door.
  grate(34,10),pane(3.4,4.8,2.43,.47),pane(23,59,-.81,.61),glow(10,20,.90),
  pane(46,24,-.64,.48),pane(15,43,1.4,.39),pane(22,33,-.9,.55),
  // Distant furnace, sun through cloth, hearth, hand brake, wall lantern, canopy, exit.
  glow(21,10,.99),pane(17,19,.60,.83),grate(29,24),pane(10,32,1.16,.55),
  wick(),pane(25,17,1.03,.69),pane(17,32,-1.18,.67),
  // Print shop, roof, ink vats, hanging leaves, painter's window, debt lamp, white shop.
  pane(20,44,.97,.31),pane(36,16,1.10,.46),pane(24,73,-1.06,.68),pane(27,31,1.17,.38),
  pane(19,25,-1.45,.08),wick(),pane(77,35,-.59,0),
  // Remembered range, green glass, ice fissure, torn roof, narrow light, pane, slit.
  glow(29,14,.88),pane(35,64,-.69,0),pane(22,45,1.02,0),pane(26,15,-.56,0),
  pane(11,47,.33,0),pane(29,48,-.88,.025),pane(17,12,.74,.13),
  // Open street.
  glow(121,65,.29),
];

// Visible secondary sources. Reflections in the oven brass, the writing
// mirrors and the wet stones remain receivers. The original ray must come
// from a casement, sky opening or living fire.
export const neighbours=new Map([
  [0,[[559,201,207,.47,glow(12,14,.76)],[766,217,222,.60,glow(11,20,.86)]]],
  [1,[[699,47,330,.44,pane(53,31,-.30,.03)]]],
  [10,[[905,79,245,.34,pane(9,31,-.84,.60)]]],
  [14,[[890,43,305,.59,pane(59,34,-.87,.05)]]],
  [16,[[740,180,153,.45,glow(4,10,.92,.18)],[794,159,164,.50,glow(4,12,.94,.19)]]],
  [17,[[213,108,225,.40,pane(38,61,.55,.44)],[305,117,206,.22,pane(31,52,.54,.39)]]],
  [29,[[164,146,445,.72,pane(19,19,.59,.59)]]],
  [32,[[746,182,252,.30,pane(9,42,-.9,.64)],[842,160,252,.31,pane(8,47,-.9,.65)],
    [932,258,121,.49,glow(7,13,.92)]]],
  [38,[[164,109,333,.95,pane(14,52,1.43,.55)]]],
  [44,[[776,99,330,.67,pane(32,32,-.71,.63)]]],
  [56,[[621,100,335,.40,glow(112,32,.015)]]],
]);
