const descriptions=[
  ["Hand closed round wool","Three fingers bend back together. Narrow ridges cross the cuff."],
  ["Hand with a marked thumb","A long thumb opens away from the palm. Two little grooves meet on its pad."],
  ["Hand with a crooked forefinger","The last joint stays bent. The other three fingers fold out of its way."],
];
const contacts=[
  "Mara feels the weave at his cuff. The blanket went on down. The soldier’s fingers kept the thickness of its hem.",
  "Mara takes the weight at the wrist. A parrot’s claw pressed two small grooves into the old woman’s thumb. Her hand stayed open.",
  "Mara steadies the wrist. The other fingers curl into the palm. The crooked forefinger reaches past her hand.",
];
export const plasterWords=p=>p.kind===608?descriptions[p.id-6]:null;
export const plasterContact=p=>p.kind===608?contacts[p.id-6]:null;
