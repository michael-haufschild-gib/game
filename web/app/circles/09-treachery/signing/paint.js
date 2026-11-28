import { bench,cable,mix,nib } from "./score.js";
import { accountPage,littlePlayer,quill } from "./paper.js";
import { oval,stroke } from "../../../cast/company/drawing.js";

const edge="#9d8468",wood="#58463b";
function rack(c,scene,travel){
  const d=(scene-61)*960;
  const at=t=>{const p=cable(t);return [p.x-d,p.y-11];};
  stroke(c,[at(0),at(.25),at(.5),at(.75),at(1)],"#473b34",1.7);
  stroke(c,[at(0),at(.25),at(.5),at(.75),at(1)],"#ae997b",.65);
  const end=scene===61?at(0):at(1);oval(c,...end,3,3,"#574c44");
  if(scene===62){
    const y=311+54*travel;
    stroke(c,[end,[254,292],[254,y]],"#86765e",1);
    oval(c,254,292,3.5,3.5,wood);
    c.fillStyle="#514c4b";c.fillRect(250,y,8,13);
  }
}
export function accountBench(c,room){
  if(room.scene!==61 || !room.drama?.leaf)return;
  const {x,y}=bench;rack(c,61,room.drama.leaf.travel);
  for(const [dx,foot] of [[-30,369],[28,397]]){
    stroke(c,[[x+dx,y],[x+dx+2,foot]],wood,6);
    stroke(c,[[x+dx-2,y],[x+dx,foot]],edge,1);
  }
  stroke(c,[[x-37,y+6],[x+38,y+6]],wood,8);
  stroke(c,[[x-37,y+3],[x+38,y+3]],edge,1.7);
  oval(c,x+33,y-8,3.6,2.2,"#a68b6a");
  const s=room.drama.leaf;
  for(const dx of [-19,18])oval(c,x+dx,y+2,1.2,.65,"#312a27");
  if(s.travel<1)accountPage(c,cable(s.travel),s,mix(1,.55,s.travel));
}
function ledger(c,p){
  if(!p.atCounter){
    stroke(c,[[799,p.y+8],[800,416]],wood,5);stroke(c,[[827,p.y+8],[829,416]],wood,5);
    stroke(c,[[791,p.y+5],[835,p.y+5]],edge,3);
  }
  stroke(c,[[p.x-11,p.y+2],[p.x+9,p.y]],"#734f44",5.4);
  stroke(c,[[p.x-10,p.y+1],[p.x+9,p.y-.7]],"#b29678",1.5);
}
export function deskHands(c,room){
  const s=room.drama?.leaf;
  if(!s)return;
  if(room.scene===63 && s.paper){
    ledger(c,s.ledger);
    accountPage(c,s.paper,{...s,ink:[1,1],pressed:1},.71,s.pageAngle??0,true);return;
  }
  if(room.scene!==61)return;
  if(s.pressed<1)littlePlayer(c,s.player,s.playerPoint, .72);
  if(s.writing!==null)quill(c,nib(s.writing,s.ink[s.writing]));
  if(s.dust>0&&s.dust<1){
    for(let i=0;i<7;i++){
      const dx=Math.sin(i*11)*8;
      oval(c,s.salt.x+dx*s.dust,s.salt.y+(bench.y-s.salt.y)*s.dust+i*.45,.8,.6,"#bfa676");
    }
  }
}
export function pressLeaf(c,room,a,sheet){
  const s=room.drama?.leaf;
  if(!s?.issued)return;
  rack(c,62,s.travel);
  const ink={...s,ink:[1,1],pressed:1};
  if(s.travel<1){
    const p=cable(s.travel);p.x-=960;
    accountPage(c,p,ink,mix(1,.55,s.travel));return;
  }
  accountPage(c,a,ink,.52);
  if(room.targetX===3)accountPage(c,sheet,ink,.56,.07,true);
}
