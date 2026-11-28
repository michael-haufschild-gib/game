import { castSheet } from "./paper.js";
import { registerOpening } from "./aperture.js";

// The little road passes behind the open shutters. Its cornice, damaged
// cloth and working lamp all belong to the nearer layer.
const bill=registerOpening(21,[[176,146],[179,111],[177,99],[201,85],[215,94],
  [223,80],[240,79],[244,67],[260,78],[277,78],[283,43],[300,45],[316,52],
  [346,40],[357,25],[374,28],[397,21],[418,34],[440,49],[460,57],[477,55],
  [493,63],[505,52],[532,51],[542,62],[557,58],[575,66],[596,67],[619,77],
  [642,78],[652,85],[651,97],[669,111],[680,127],[687,157],[674,176],
  [668,195],[659,215],[650,245],[629,247],[604,244],[574,248],[547,244],
  [510,244],[472,239],[449,240],[422,235],[386,232],[351,224],[332,220],
  [309,219],[309,186],[294,180],[263,172],[240,162],[205,155]]);

export function giltRoad(room,left){
  if(left>686 || left+960<176)return null;
  const art=castSheet("gilt-road");if(!art)return null;
  const drift=Math.max(-49,Math.min(49,(left+480-442)*.22));
  return {...bill,art,picture:[107+drift,-8,647,250],cutEdge:false};
}

// Survey of the near ramp. Interpolate across its slight sag in the middle.
const sill=[.878,.829,.782,.735,.696,.651,.603,.559,.522];
export function roadDeck(road,x){
  const [left,top,width,height]=road;
  const p=Math.max(0,Math.min(7.999,(x-left)*8/width)),i=Math.floor(p);
  return top+height*(sill[i]+(sill[i+1]-sill[i])*(p-i));
}
