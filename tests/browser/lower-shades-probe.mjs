import { assay,count } from "./shades-probe.mjs";
import { underMarble } from "../../web/app/circles/06-heresy/apparatus/lid.js";
import { sheet } from "./stage-probe.mjs";

function underside(room){
  const paint=sheet().getContext("2d");
  underMarble(paint,room);
  return paint.getImageData(0,0,960,540).data;
}
export async function tomb(shots){
  const company=await assay(35,shots,(shut,open,noCity,empty)=>({
    horizon:count(open,noCity,[340,82,376,96]),returnWall:count(open,noCity,[73,78,80,90]),
    eye:count(shut,open,[158,278,73,28],3),reader:count(open,empty,[160,278,70,29],5)}));
  const [before,after]=shots.slice(0,2).map(underside);
  return {...company,hand:count(before,after,[495,322,54,31]),outside:count(before,after,[453,360,100,36])};
}
export function falseFace(shots){
  return assay(49,shots,(mirror,proof,empty,old)=>({
    eyehole:count(mirror,proof,[465,215,71,73],6),people:count(proof,empty,[452,211,111,78]),
    ditches:count(proof,old,[341,272,315,86]),shelf:count(proof,old,[785,100,85,130])}));
}
export function forIce(shots){
  return assay(56,shots,(solid,melt,empty,flat)=>({
    shoulder:count(melt,empty,[437,209,124,102]),window:count(solid,melt,[446,209,90,91],4),
    facets:count(melt,flat,[415,218,172,84],4),otherWing:count(melt,flat,[184,202,100,94],3)}));
}
export function twoReaders(shots){
  return assay(41,shots,(before,after,empty)=>({
    page:count(before,after,[643,125,46,55],3),sameWords:count(before,after,[711,126,37,49],3),
    neighbour:count(after,empty,[711,126,37,49],6)}));
}
export function returnReader(shots){
  return assay(40,shots,(before,after,empty)=>({
    fold:count(before,after,[204,235,41,46],3),visible:count(after,empty,[204,235,41,46],6)}));
}
