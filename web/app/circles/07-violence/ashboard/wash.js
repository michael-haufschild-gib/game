import { oval,stroke } from "../../../cast/company/drawing.js";
import { polygon } from "../../../cast/upstage-company/hands.js";
import { plies } from "./paper.js";
import { coldFoot,dryCuts } from "./poses.js";
const bank=[[671,420],[731,416],[753,412],[772,421],[825,420],[853,418],[883,423]];
function stone(c){
  polygon(c,[[710,419],[750,409],[758,414],[768,434],[836,439],[859,417],[885,422],[859,444],[775,445]],"#49413c","#8a7969");
  plies(c,bank,2.6);
  for(const x of [745,753,844,850])stroke(c,[[x-3,418],[x+1,422],[x,427]],"#766759",1.3);
}
function water(c,s,r){
  const {water,foot,angle}=s;
  const contact=Math.max(0,Math.min(1,(431-foot*30-water+1.5)/3));
  const end=413+73*Math.sin(angle);
  const displaced=s.phase===4?Math.max(0,Math.min(1,(end-water)/5)):0;
  const y=water-displaced*.9-contact*.5;
  polygon(c,[[762,y],[780,y+1],[811,y-1],[836,y],[853,y-.6],[842,438],[781,441],[770,437]],"#655c51","#9d9480");
  const grit=s.film*.55+(r.seatShadowX??0)*.45;
  for(let i=0;i<16;i++)oval(c,773+(i*31)%74,y+2+(i*3)%8,.7+grit*.6,.48,"#91826c");
  if(displaced)stroke(c,[[816,y+1],[825,y+1.7],[835,y+.2]],"#c3b79c",.84);
  if(contact&&s.phase<5){
    const x=coldFoot(s)[0]-44*960;
    oval(c,x,y+1,3+contact*4,1.4,"#a79c85");
  }
}
function returnLip(c,s,r){
  const lip=687+55*s.bypass,heel=659+42*s.wedge;
  plies(c,[[608,397],[645,402],[684,396],[lip,394],[750,408],[769,423]],3.1);
  if(r.flow>.015)stroke(c,[[611,396],[644,400],[684,395],[lip,393],[751,407],[768,421]],
    "rgba(194,181,151,.72)",.7+r.flow*1.2);
  plies(c,[[683,394],[749,394]],4.3);
  plies(c,[[lip-8,388],[lip+3,391],[lip+7,389]],3.2);
  plies(c,[[655,366],[705,366]],3.3);
  plies(c,[[heel-9,367],[heel+7,360]],3.7);
  plies(c,[[656,366],[659,415]],2);
  const end=r.complete?829:790+40*s.wedge;
  stroke(c,[[heel,364],[706,365],[712,401],[753,407],[end,419]],"#c3a17a",1.3);
  for(const [x,y] of [[706,365],[712,401]])oval(c,x,y,2.6,2.6,"#a38b68");
  polygon(c,[[end-12,422],[end+2,415],[end+2,423],[end-13,428]],"#a28562","#d3b083");
  if(s.phase===4)plies(c,[[755,408],[758,388],[764,386]],2.3);
}
export function ashWash(c,r,s){
  stone(c);water(c,s,r);returnLip(c,s,r);
}
export function makeBoard(c,s,origin){
  c.save();c.translate(s.beamX-origin,s.beamY);c.rotate(s.beamAngle);
  polygon(c,[[-36.5,-2.1],[-24,-2.9],[29,-2.8],[36.5,-.2],[33.5,3.4],[-17,3.1],[-36.5,2.3]],"#ab865e","#ddbd92");
  stroke(c,[[-33,-.4],[-18,-.8],[2,.2],[25,-.6]],"#78583d",.9);
  for(const x of [5,9])stroke(c,[[x,-2.2],[x+1,.4],[x,2.3]],"#a24e39",1.75);
  if(s.stain>.005){
    c.globalAlpha=Math.min(.92,s.stain*1.9);
    polygon(c,[[-10,-1.7],[-3,-2.4],[30,-2.2],[35,0],[32,2.5],[-8,2],[2,.1]],"#68655c");
    for(const x of [1,6,17,24])oval(c,x,-.4,.9+s.film,.45,"#b5aa92");
  }
  c.globalAlpha=1;
  for(const x of dryCuts)stroke(c,[[x,-2.2],[x+1.6,.1]],s.stain>.25?"#55554b":"#574333",1.1);
  c.restore();
}
