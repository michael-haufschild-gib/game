import { stroke,oval } from "../../../cast/company/drawing.js";
import { linePocket,treadGrain } from "./joinery.js";
import { cut,musician } from "./material.js";
import { fitting,pencil,shelfSpot } from "./geometry.js";

const EDGE="#a3825e",DARK="#342b28",LIGHT="#d0b68a";
function pit(c){
  cut(c,[[741,424],[811,408],[811,467],[746,476]],"#332a2b","#7c6555");
  linePocket(c);
  cut(c,[[744,425],[750,427],[750,460],[745,472]],"#4f4039","#6e5849");
  stroke(c,[[750,466],[770,461],[806,461]],"#6b584c",2.1);
  for(let i=0;i<5;i++)stroke(c,[[806-i*9,424+i*1.9],[809-i*9,451+i]],"#453831",.75);
  stroke(c,[[737,424],[746,422],[750,424]],LIGHT,2);
}
function tread(c,d){
  const [x,y]=[d[4],d[5]];
  cut(c,[[x-2,y-2],[806,404],[813,407],[810,413],[x,y+6]],"#80644b","#513e34");
  treadGrain(c,x,y);
  stroke(c,[[x,y-2],[805,405],[810,406]],"#bc9a71",1.5);
  stroke(c,[[x+3,y+2],[(x+807)/2,(y+408)/2+1],[805,409]],"#b0916b",.65);
  const g=fitting("toe",d),pin=fitting("pin",d);
  stroke(c,[[x-1,y+1],[(x+g.x)/2-4,(y+g.y)/2+4],[g.x,g.y],[x+4,y]],"#3c2e28",3);
  stroke(c,[[g.x,g.y],[x+4,y]],"#b08b59",1.05);
  stroke(c,[[804,409],[810,409],[pin.x,pin.y]],"#473c37",4.9);
  stroke(c,[[810,407],[pin.x,pin.y-1]],"#b09977",1.3);
  oval(c,810,409,4.3,3.4,"#705a49");oval(c,809,408,1.5,1.2,"#d8ba88");
}
function rope(c,d){
  const knot=fitting("line",d);
  const pin=fitting("pin",d);
  const tail=[[pin.x,pin.y],[867,366],[899,361],[knot.x,knot.y]];
  stroke(c,tail,"#574434",2.9);stroke(c,tail,"#ac916d",1.05);
  stroke(c,[[knot.x,knot.y],[923,402],[933,406]],"#967c5b",1.2);
  for(const [x,y]of [[867,366],[899,361]]){oval(c,x,y,3.5,3,"#6c5648");oval(c,x,y,1.1,1.1,LIGHT);}
  oval(c,knot.x,knot.y,3,2.4,EDGE);
}
function tuning(c,i,q){
  stroke(c,[[q.x-7,q.y+2],[q.x,q.y+4],[q.x+7,q.y+1]],"#c3a578",1.65);
  if(i===14){
    stroke(c,[[q.x+3,q.y-6],[q.x+7,q.y-23],[q.x+11,q.y-25]],"#d2ad79",1.75);
    oval(c,q.x+3,q.y-7,2,2.8,"#96683e");
  }else{
    stroke(c,[[q.x-6,q.y-22],[q.x+8,q.y-13]],"#d8bd93",1.35);
    stroke(c,[[q.x-6,q.y-21],[q.x+8,q.y-12]],"#584032",.7);
  }
}
function player(c,d,s,i){
  const q=shelfSpot(i,d),pulse=s.downbeat??2;
  const tilt=d[25+i]+Math.sin(pulse*13-i*.18)*Math.exp(-pulse*4)*.19;
  const picked=s.choices[2]===0?14:8;
  if(i===picked && s.performed>=3)return;
  if(i===8 && s.marks[0]?.relay)return;
  const featured=s.performed===2&&(i===14||i===8);
  musician(c,i,[q.x,q.y],q.fold,tilt,featured?1.35:.93+q.row*.13);
  if(featured)tuning(c,i,q);
}
function rank(c,d,s){
  const paper=d[3];if(paper<.015)return;
  for(const row of [0,1]){
    const a=shelfSpot(row*9,d),b=shelfSpot(row*9+8,d),yy=a.y+1;
    cut(c,[[a.x-5,yy],[b.x+7,yy-1.4],[b.x+5,yy+2],[a.x-4,yy+4]],"#6e5844","#b69970");
    for(let i=row*9;i<(row+1)*9;i++)player(c,d,s,i);
  }
}
function wedge(c,d,beat){
  const lift=d[0],x=beat===3?826-27*lift:810-11*lift,y=beat===3?386-4*lift:408-26*lift;
  if(beat<=3)cut(c,[[x-3,y-2],[x+9,y-2],[x+8,y+5]],"#d2b883","#6e5948");
  if(beat===0&&lift<.2)cut(c,[[746,423],[754,419],[752,410]],"#d2ba94","#705f50");
}
function lead(c,at){
  stroke(c,[[at.x-9,at.y+4],[at.x+10,at.y-4]],"#342b26",3.3);
  stroke(c,[[at.x-8,at.y+3],[at.x+8,at.y-4]],"#b48b59",2.5);
  cut(c,[[at.x+7,at.y-5],[at.x+13,at.y-6],[at.x+9,at.y-2]],"#d8c095",DARK);
}
function oldSeat(c,s){
  const y=396;
  for(const [i,x] of [120,182].entries()){
    cut(c,[[x-13,y],[x+13,y-2],[x+12,y+5],[x-11,y+6]],"#795e48","#b09470");
    stroke(c,[[x-6,y+2],[x+8,y]],"#4b372d",1.2);
    stroke(c,[[x-9,y+6],[x-12,421]],EDGE,2.8);
    stroke(c,[[x+10,y+5],[x+13,420]],DARK,3);
    if(i===s.earlyFold)musician(c,i?8:14,[x,y-1],1,0,1.25);
    else cut(c,[[x-4,y-2],[x+3,y-4],[x+6,y-1]],LIGHT,EDGE);
  }
}
export function drawPaperOrchestra(c,room){
  const s=room.drama;
  if(room.scene===2 && s?.earlyFold!==undefined){oldSeat(c,s);return;}
  if(room.scene!==6||!s?.orchestra)return;
  const d=s.orchestra;
  pit(c);tread(c,d);rope(c,d);rank(c,d,s);wedge(c,d,s.performed);
  if(s.performed===1)lead(c,pencil(d));
}

export function drawHeldPlayer(ctx,prop){musician(ctx,prop.kind==="reed"?14:8,[prop.x,prop.y+5],1,0,1.04);}
