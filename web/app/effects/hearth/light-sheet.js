import { changedBounds } from "../../engine/cutout-surface.js";
import { mouthFor } from "./mouths.js";
import { printGas,tile } from "./materials.js";

function sheet(width,height){
  const c=document.createElement("canvas");c.width=width;c.height=height;
  return c.getContext("2d");
}
function expose(ctx,entry,dx=0,dy=0){
  const {m,slot,source,x,y}=entry;
  ctx.save();ctx.transform(1,m.shear,0,1,x-dx,y-dy);
  ctx.drawImage(source,slot*tile,0,m.w,m.h,0,0,m.width,m.height);
  ctx.restore();
}
function between(ctx,entry,cast){
  const {x,y,m}=entry,up=Math.min(0,m.width*m.shear);
  const left=Math.floor(x),top=Math.floor(y+up);
  ctx.save();ctx.globalCompositeOperation="copy";ctx.clearRect(0,0,tile,tile);
  expose(ctx,entry,left,top);
  ctx.globalCompositeOperation="destination-out";
  ctx.drawImage(cast,-left,-top,960,540);ctx.restore();
  return [left,top];
}
function ink(ctx,room,m,slot){
  const x=slot*tile;
  ctx.save();ctx.beginPath();ctx.rect(x,0,tile,tile);ctx.clip();
  ctx.clearRect(x,0,tile,tile);ctx.translate(x,0);
  const set=printGas(ctx,m,room.fireboxGas);
  ctx.restore();return set;
}
export function firelightSheet(){
  const stock=sheet(tile*2,tile),slots=[];
  let revision=0,damage=null,visible=[],cut;
  return {image:stock.canvas,get revision(){return revision;},get damage(){return damage;},
    paint(state,view){
      visible=[];let dirt=null;
      for(const room of state.locations??[state]){
        room.emittingMouth=false;
        if(!room.fireboxGas)continue;
        const m=mouthFor(room.scene),slot=room.scene%2,stamp=room.scene+"/"+room.firebox.revision;
        if(slots[slot]!==stamp){
          if(!ink(stock,room,m,slot))continue;
          slots[slot]=stamp;dirt=changedBounds(dirt,[slot*tile,0,tile,tile]);
        }
        room.emittingMouth=true;
        visible.push({m,slot,source:stock.canvas,x:m.x+room.origin-view.center+480,y:m.y});
      }
      state.firePrints=visible;
      if(dirt){damage=dirt;revision++;}
    },
    draw(ctx,upstage){
      for(const entry of visible){
        if(!upstage.active){expose(ctx,entry);continue;}
        cut??=sheet(tile,tile);
        const [x,y]=between(cut,entry,upstage.image);
        ctx.drawImage(cut.canvas,x,y);
      }
    }};
}

export function registerFirelight(values,offset,prints=[]){
  values.fill(0,offset,offset+16);
  for(const {m,slot,x,y} of prints){
    values.set([x,y,1/m.width,1/m.height],offset+slot*4);
    values.set([slot*.5,m.w/(2*tile),m.h/tile,m.shear],offset+8+slot*4);
  }
}
