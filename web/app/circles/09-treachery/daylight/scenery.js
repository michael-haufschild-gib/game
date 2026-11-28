import { houseURL } from "../../../boot/paths.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";

const stock=imageStock(async name=>{
  const art=new Image();
  art.src=houseURL("assets/treachery/service/"+name+".webp");
  await art.decode();
  return art;
});

export function paintedTimber(name){
  const ready=stock.get(name);
  if(!ready)stock.request(name);
  return ready;
}

// The two side entrances have different flags and slopes. Cut the boards to
// the same native surveyed feet that carry Mara, including the well bottom.
export function serviceWall(room){
  if(!room.daylight?.inside)return null;
  const bed=room.terrain.find(span=>span.kind===0 && span.y0>450 && span.y0===span.y1);
  if(!bed)return null;
  const west=room.terrain.find(span=>span.right===bed.left);
  const east=room.terrain.find(span=>span.left===bed.right);
  if(!west || !east)return null;
  const left=west.left-room.origin,right=east.right-room.origin;
  const glass=room.props.find(fitting=>fitting.kind===2505);
  if(!glass)return null;
  const top=glass.y-133;
  return {box:[left-14,top,right-left+28,bed.y0+10-top], feet:[
    [left-14,west.y0],[left,west.y0],[bed.left-room.origin,bed.y0],
    [bed.right-room.origin,bed.y1],[right,east.y1],[right+14,east.y1],
  ]};
}

export function scenicWall(ctx,section,art){
  const [x,y,w,h]=section.box;
  ctx.save();ctx.beginPath();
  ctx.moveTo(x,y);ctx.lineTo(x+w,y);
  for(let i=section.feet.length-1;i>=0;i--)ctx.lineTo(...section.feet[i]);
  ctx.closePath();ctx.clip();
  if(art)ctx.drawImage(art,x,y,w,h);
  else {
    ctx.fillStyle="#373533";ctx.fillRect(x,y,w,h);
    ctx.fillStyle="#4b4239";ctx.fillRect(x,y+h*.24,w,4);
  }
  ctx.restore();
}
