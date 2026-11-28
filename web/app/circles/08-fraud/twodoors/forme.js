import { stroke,oval } from "../../../cast/company/drawing.js";
import { wood,note,sigil,patch } from "./paper.js";
import { fibres } from "./fibres.js";
const witness=["Clelia Moro","Piero, lodger"];
function rule(c,x,y,w,h){
  stroke(c,[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],"#725f49",.9);
}
function letters(c,text,x,y,size,ink="#3d372f"){
  c.fillStyle=ink;c.font=size+"px Georgia,serif";c.fillText(text,x,y);
}
function sheet(c,x,y,w,s){
  const scale=w/120;c.save();c.translate(x,y);c.scale(scale,scale);
  patch(c,[[0,1],[58,-.7],[119,1],[120,44],[80,45],[53,44],[2,46]],"#ccba98","#917858");
  fibres(c,0,0,120,46);
  for(const i of [0,1]){
    const yy=7+i*18,v=i?s.piero:s.clelia;
    sigil(c,7,yy+5,i,.68);
    letters(c,witness[i],15,yy+4,7.4);letters(c,"seen in gallery",15,yy+11,5.5);
    rule(c,68,yy-2,48,13);
    if(v===1){letters(c,"crossing",70,yy+3.2,6.2);letters(c,"unwitnessed",70,yy+9.4,6.2);}
    if(v===3){
      letters(c,"CROS",70,yy+5,6.2);letters(c,"SED",90,yy+8,6.2);
      patch(c,[[83,yy-1],[87,yy+4],[85,yy+7],[91,yy+11],[86,yy+9],[82,yy+5]],"#514439","#dfcaab");
    }
  }
  c.restore();
}
function furniture(c,x,y,kind){
  const low=kind===3223;
  patch(c,[[x-9,y+2],[x-8,y-(low?2:5)],[x+8,y-(low?2:5)],[x+9,y+2]],low?"#8c7657":"#aba79a","#605c50");
  stroke(c,[[x-8,y+3],[x+8,y+3]],"#312f2d",1.4);
  if(!low)letters(c,kind===3226?"CROSSED":"? · ?",x-7,y+.2,3.8);
}
function sortKey(cell){return cell===3?3226:3221+cell;}
function bed(c,s){
  wood(c,45,336,160,9);wood(c,50,341,8,70);wood(c,196,340,6,64);
  for(const i of [0,1]){
    const yy=i?383:349,cell=i?s.piero:s.clelia;
    wood(c,77,yy-6,98,13);sigil(c,85,yy,i,.76);rule(c,143,yy-4,26,8);
    if(s.lines&(1<<i))letters(c,witness[i],93,yy+1,5.3,"#d6c6a3");
    furniture(c,156,yy,cell===0?3223:sortKey(cell));
  }
}
export function forme(c,r,s){
  if(!s.certificates||!s.resolved)return;
  bed(c,s);wood(c,41,404,156,8);
  const active=r.props.filter(p=>p.visible&&p.kind>=3220&&p.kind<=3229);
  for(const p of active){
    if(p.kind===3220||p.kind===3221){furniture(c,p.x,p.y,3222);sigil(c,p.x,p.y-2,p.kind-3220,.8);}
    if([3222,3223,3226].includes(p.kind))furniture(c,p.x,p.y,p.kind);
  }
  if(s.trial||s.sealed||s.failure===6){
    wood(c,69,275,3.6,66);wood(c,203,274,3.6,66);
    stroke(c,[[69,276],[207,275]],"#756a54",1.3);sheet(c,77,277,121,s);
    oval(c,80,279,1.65,1.2,"#806e52");oval(c,194,279,1.6,1.3,"#806e52");
    stroke(c,[[193,338],[193,350],[189,351]],"#ad9976",2.5);
  }
  else{note(c,184,339,20,16);oval(c,193,348,3.8,2.4,"#ccba94");}
}
export function daylight(c,s){
  if(!s.sealed)return;
  wood(c,639,344,4,79);wood(c,739,343,4,80);
  stroke(c,[[635,344],[749,343]],"#66503c",1.7);
  sheet(c,635,344,113,s);
  oval(c,690,345,2,1.6,"#68583e");
}
