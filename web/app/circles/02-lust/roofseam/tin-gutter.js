import { gutterFacing } from "../../../scenery/kit/rain-stock.js";
import { path,stroke } from "../../../cast/company/drawing.js";

const upper=[[6,290.5,6],[47,298.5,7.6],[88,310.2,6.6],[145.5,322.3,7],[151,324,7.2]];
const trough=new Path2D("M6 290.5L47 298.5L88 310.2L145.5 322.3L151 324L149 331.2L88 316.8L47 306.1L7 296.5Z");
const elbow=new Path2D("M145.8 322.7Q152 322.8 153 327L155 340L150.5 343L146.4 331Z");
const fold=[[145.8,322.7,8],[150,324.1,17],[155,337,5]];

export function patchedGutter(c){
  path(c,trough,"#615e54","#494640");
  gutterFacing(c,upper,trough,true);
  path(c,elbow,"#68675b","#575246");
  gutterFacing(c,fold,elbow,true);
  stroke(c,[[146.6,326.4],[151.7,325.5],[152.7,326.5]],"#918879",.85);
  stroke(c,[[150.6,341.2],[153.4,340.4],[155.1,339.5]],"#423d33",1.4);
  // A bracket at each stud bears the canal's weight while the fabric above
  // it empties. Neither rises with the cloth when the hauling end is taken.
  for(const [x,y] of [[32,297.1],[111,316.1]]){
    stroke(c,[[x+1,y-1],[x+.7,y+5],[x+4,y+6]],"#565047",1.1);
    stroke(c,[[x+1.1,y],[x+1.4,y+4.4]],"#a59a85",.55);
  }
}
