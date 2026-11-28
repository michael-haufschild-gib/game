import { castSheet,cut,foldFigure } from "./paper.js";
import { rawToWorldY } from "../../scenery/plates/registration.js";
import { chapelReader } from "../../circles/06-heresy/chapel-stock/reader.js";

const pages=[1770,10,402,647],reader=[0,0,595,724],singer=[1101,0,625,724];
const firstSlit=[[128,304],[150,298],[180,299],[231,306],[262,307],[260,317],
  [231,314],[191,311],[152,309],[129,311]];
function underLid(ctx,r){
  const pts=firstSlit.map(([x,y])=>[x,rawToWorldY(r.scene,x,y)]);
  ctx.beginPath();ctx.moveTo(...pts[0]);
  for(const p of pts.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.clip();
}
function buried(ctx,r,art){
  const depth=(348-r.props[5].y)/20,ear=r.complete?1:depth;
  ctx.save();underLid(ctx,r);ctx.translate(196,rawToWorldY(35,196,339));
  const look=ear*3.4;
  foldFigure(ctx,art,2172,reader,[38,48],[[0,look,-ear*3.7],[.26,look*.6,-ear*2.4],
    [.55,look*.2,0],[1,0,0]]);ctx.restore();
}
function lectern(ctx,art,haze,light){
  const t=light*.83,cover=4.1+13*t;
  ctx.save();ctx.translate(6,0);ctx.rotate(-.37+.72*t);
  cut(ctx,art,2172,pages,[-3,-cover,12,cover+1]);ctx.restore();
  ctx.save();ctx.translate(-11,2);ctx.rotate(-.21+light*.19);
  cut(ctx,art,2172,[615,206,480,503],[0,-16-haze,21,20]);ctx.restore();
}
function balcony(ctx,r,art,mark,saved){
  const [x,sill,scale]=mark;
  const y=rawToWorldY(r.scene,x,sill);
  const t=r.reducedMotion?0:r.time??0;
  const word=saved?0:Math.sin(t*2.1+x)*.6;
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ctx.beginPath();ctx.rect(-30,-75,60,75);ctx.clip();
  // The top of the rail covers the lip of the book. Its page rises above
  // the binding only while this reader is still giving out the old cue.
  ctx.translate(0,12);
  foldFigure(ctx,art,2172,singer,[48,59],[[0,saved?4:0,word+3.1*Number(saved)],
    [.22,saved?2.3:0,word*.7],[.52,0,0],[1,0,0]]);
  ctx.translate(0,-16);lectern(ctx,art,0,saved?0:.75+word*.3);ctx.restore();
}
export function reciters(ctx,room){
  if(![35,36,40,41].includes(room.scene))return;
  const art=castSheet("buried-company");if(!art)return;
  if(room.scene===35)buried(ctx,room,art);
  if(room.scene===36)chapelReader(ctx,room,art);
  if(room.scene===40)balcony(ctx,room,art,[224,266,.64],room.wardrobe?.rolled);
  if(room.scene===41){
    balcony(ctx,room,art,[665,185,.86],room.wardrobe?.confessing);
    balcony(ctx,room,art,[729,183,.69],false);
  }
}
