import { stroke,oval } from "../../../cast/company/drawing.js";
import { note,patch,sigil,truss,wood } from "./paper.js";
function letter(c,x,y,txt,size){
  c.fillStyle="#342f2b";c.font=size+"px Georgia,serif";c.fillText(txt,x,y);
}
function bench(c){
  wood(c,743,390,187,12);wood(c,749,399,10,24);wood(c,916,397,9,26);
  wood(c,747,345,178,4);wood(c,750,333,4,57);wood(c,919,332,4,60);
  stroke(c,[[749,386],[917,382]],"#c6ad7c",1.15);
}
function bearing(c,s){
  const x=s.support;stroke(c,[[750,401],[865,400]],"#2b2825",3.2);
  stroke(c,[[x,397],[x-2,381],[x,356]],"#493e32",4.6);
  stroke(c,[[x-1,395],[x-2.8,381],[x-.8,355]],"#b49c72",1.4);
  patch(c,[[x-16,356],[x-14,351],[x+14,350],[x+16,354],[x+3,359],[x-2,360]],"#c7b58e","#7a6a50");
  oval(c,x-2,381,2.3,2.2,"#887353");
  patch(c,[[x-8,402],[x-6,395],[x+2,391],[x+9,394],[x+4,399]],"#d0bb92","#77684d");
  for(const u of [791,810])stroke(c,[[u,399],[u-1,403]],"#b89963",1.3);
}
function wetSeam(c,s){
  const x=757+79*s.peel,y=348-12*s.buckle,glue=791+19*s.peel;
  note(c,754,339,88,29);
  letter(c,761,359,"Moro–Raso",10);
  patch(c,[[glue,344],[x,y-2],[x+4,y+6],[x+2,365],[glue+.8,361]],"#c9b493","#89704e");
  stroke(c,[[glue,344],[glue+1,350],[glue-1,356],[glue+1,361]],"#a6815a",1);
  stroke(c,[[glue,348],[(glue+x)*.5,y+1],[x,y]],"#efe0bc",.8);
  oval(c,x,y,3.6,2.6,"#d6bc88");
}
function leaf(c,s,i){
  const center=i?855:781,rest=i?870:764,dx=i?s.blueShift:s.redShift,yy=i?383:366,x=center+dx;
  patch(c,[[center-31,yy-9],[center+30,yy-10],[center+29,yy-1],[center-31,yy]],"#c1af90","#79694e");
  patch(c,[[x-26,yy+.4],[x-9,yy-1],[x-3,yy+1],[x+19,yy],[x+25,yy+1],[x+24,yy+9],[x-25,yy+9]],"#cfbc9a","#79694e");
  for(const n of [-11,-3,10]){
    stroke(c,[[rest+n,yy-8],[rest+n+.3,yy-.7]],"#8c8069",1.3);
    stroke(c,[[x+n+.3,yy+.5],[x+n+.8,yy+7]],"#8c8069",1.3);
  }
  stroke(c,[[center-27,yy-3.6],[center+24,yy-4]],"#423a31",1.6);
  stroke(c,[[center-27,yy-.3],[center+13,yy-.3]],"#423a31",1.05);
  stroke(c,[[x-12,yy+.15],[x+23,yy+.15]],"#423a31",1.05);
  c.save();c.beginPath();c.rect(rest-10,yy-7,20,7);c.clip();sigil(c,rest,yy,i,1.2);c.restore();
  c.save();c.beginPath();c.rect(x-10,yy,20,8);c.clip();sigil(c,x,yy,i,1.2);c.restore();
  oval(c,x,yy+1,2.4,1.7,"#9b825c");
}
const days=["","I","II","III","IV","V","VI","VII"];
function dateline(c,s,x){
  wood(c,852,354,58,5);
  for(let i=1;i<=7;i++){const dx=849+8*i;stroke(c,[[dx,353],[dx,357]],"#312b26",1.2);}
  oval(c,x,357,4.4,3.6,"#c3aa7c");letter(c,x-3,350,days[s.day],6);
  stroke(c,[[922,378],[921,367],[918,363]],"#b3986e",2.7);
  if(s.wrongDay&&!s.resolved){
    note(c,862,368,32,13);letter(c,865,377,days[s.wrongDay]+" · Moro | Raso",4.5);
    stroke(c,[[863,370],[881,372],[888,378]],"#95816b",1.1);
  }
}
function editions(c,s,wheel){
  for(const [x,y,w] of [[776,394,20],[903,404,28]]){wood(c,x-w/2,y-5,w,9);note(c,x-w/2+2,y-3,w-4,5);}
  if(s.route===1&&!s.carried&&s.posts===0){note(c,806,369,17,12);note(c,813,373,18,13);sigil(c,820,377,0,.8);}
  if(s.route!==2)return;
  note(c,866,322,36,24);letter(c,868,339,"Moro–Raso",6.5);
  stroke(c,[[877,324],[881,332],[877,340],[882,345]],"#675744",1.1);
  oval(c,894,335,3.6,2.2,s.clipped?"#d1b881":"#8b744f");
  if(s.resolved){note(c,866,347,40,16);letter(c,868,357,"IV · Moro | Raso",5.2);}
  dateline(c,s,wheel);
}
function nextBale(c,s){
  if(!s.joined)return;
  if(!s.carried&&!s.posts&&!s.resolved)truss(c,795,408,-.05,1.7);
  wood(c,789,400,14,4);for(let j=0;j<4;j++)stroke(c,[[790+3*j,400],[791+3*j,404]],"#2d2926",.95);
}
export function press(c,s,props){
  bench(c);bearing(c,s);
  if(s.peel<1){wetSeam(c,s);
    if(!s.paired)stroke(c,[[750,338],[785,351],[846,362]],"#725d46",1.4);
  }
  if(s.peel>=1){
    leaf(c,s,0);leaf(c,s,1);
    stroke(c,[[891,342],[900,347],[906,337]],"#c4aa7d",2.3);
  }
  if(s.joined)editions(c,s,props.find(p=>p.kind===3213)?.x??857);
  nextBale(c,s);
}
