import { styxPaper } from "./paper.js";
const underPier=[
  [411,437],[428,436],[430,433],[461,435],[485,432],[505,435],[539,435],
  [540,444],[535,459],[538,482],[518,485],[498,482],[470,486],[441,484],[416,486],[413,468],
];
const witnessArch=[
  [721,416],[722,393],[725,382],[733,373],[744,367],[756,363],[768,364],
  [780,367],[790,375],[799,386],[802,398],[802,415],[780,416],[750,416],
];
export function styxLip(scene){return scene===28?underPier:witnessArch;}
export function styxOpening(room,left){
  if(room.scene!==28&&room.scene!==34)return null;
  const near=room.scene===28;
  const box=near?[410,431,132,57]:[719,361,85,56];
  if(left>=box[0]+box[2]||left+960<=box[0])return null;
  const art=styxPaper("the-sullen");
  if(!art)return null;
  const center=box[0]+box[2]/2;
  const drift=Math.max(-6,Math.min(6,(left+480-center)*.052));
  const w=box[2]*(near?1.40:1.58),h=w*2/3;
  const picture=[center-w/2+drift,box[1]+box[3]*.65-h*.63,w,h];
  return {art,clip:styxLip(room.scene),box,picture};
}
