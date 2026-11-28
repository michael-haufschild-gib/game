// Each stop is a physical obstruction between the working place and the next
// part of the street. Its feet must stand on the same collision profile as Mara.
const marks = [
  [800,908,823,824,815,792,833], [805,853,824,913,801,818,814],
  [814,895,836,830,847,817,829], [818,826,834,916,842,806,820],
  [819,836,845,806,832,816,831], [801,840,838,818,843,918,822],
  [824,816,815,823,838,811,834], [830,840,816,826,831,846,821],
  [828,838,848,818,849,825,848],
];
const kinds = [
  ["wicket","gauze","rail","flat","chain","flat","gauze"],
  ["gauze","rail","wicket","gauze","rail","gauze","flat"],
  ["wicket","rail","chain","wicket","chain","rail","flat"],
  ["rail","chain","flat","wicket","wicket","chain","rail"],
  ["rail","rail","gauze","chain","wicket","chain","gauze"],
  ["flat","gauze","flat","wicket","chain","wicket","flat"],
  ["chain","rail","gauze","wicket","wicket","rail","flat"],
  ["flat","rail","chain","gauze","flat","wicket","flat"],
  ["flat","gauze","chain","flat","wicket","gauze","wicket"],
];
const firm = (span) => span.kind===0 || span.kind===2;
export function crossingX(scene,terrain) {
  const aim=marks[Math.floor(scene/7)]?.[scene%7] ?? 918;
  const spans=terrain.filter(firm).map((s)=>[s.left-scene*960+6,s.right-scene*960-18])
    .filter(([a,b])=>b>=a && b>=768);
  let choice=aim,dist=Infinity;
  for(const [a,b] of spans) {
    const x=Math.min(b,Math.max(a,aim));
    if(Math.abs(x-aim)<dist){choice=x;dist=Math.abs(x-aim);}
  }
  return choice;
}
export function threshold(room) {
  const x=crossingX(room.scene,room.terrain ?? []);
  const wx=room.origin+x;
  const span=room.terrain?.find((s)=>firm(s) && s.left<=wx && s.right>=wx);
  const floor=span?span.y0+(span.y1-span.y0)*(wx-span.left)/(span.right-span.left):423;
  return {x,floor,type:kinds[Math.floor(room.scene/7)]?.[room.scene%7]};
}
