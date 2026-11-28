// Every contour below comes from the Rust collision spans, including the catch
// floor into which Mara can actually fall and the rungs she can actually climb.
const ROCK = ["#423729", "#29221d", "#554836", "#302923", "#63533b"];

function line(ctx, a, b, colour, width) {
  ctx.strokeStyle = colour; ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
}

function excavation(ctx, x, right, base, room) {
  if (room.renderer!=="WebGPU") {
    const stone=ctx.createLinearGradient(0,418,0,base+6);
    stone.addColorStop(0,"#1f1b17");stone.addColorStop(.7,"#38312a");stone.addColorStop(1,"#594e3b");
    ctx.save();
    if(room.recess){
      ctx.beginPath();ctx.rect(x,420,right-x,base-420);ctx.moveTo(...room.recess.clip[0]);
      for(const point of room.recess.clip.slice(1))ctx.lineTo(...point);
      ctx.closePath();ctx.clip("evenodd");
    }
    ctx.fillStyle=stone;ctx.fillRect(x,420,right-x,base-420);ctx.restore();
  }
  for(let i=0;423+i*5<base-2;i++){
    const ledge=423+i*5;
    const chip=Math.sin(x*3.17+i*4.2)*1.9;
    line(ctx,[x+.5,ledge],[x+4+chip,ledge+2],ROCK[i%5],2.6);
    line(ctx,[right-3+chip,ledge+3],[right-.3,ledge-1],ROCK[(i+2)%5],2.3);
  }
  line(ctx,[x,base-.5],[right,base-.5],"#82705a",1.3);
}

function bridgeDeck(ctx,x,r,y0,y1) {
  ctx.fillStyle = "#2b251e";
  ctx.beginPath(); ctx.moveTo(x,y0); ctx.lineTo(r,y1);
  ctx.lineTo(r,y1+6); ctx.lineTo(x,y0+6); ctx.fill();
  line(ctx,[x,y0],[r,y1],"#a68a63",1.2);
  for (let px = x+5; px<r; px+=13) {
    const y = y0+(y1-y0)*(px-x)/(r-x);
    line(ctx,[px,y],[px+2,y+3.2],"#151411",1);
  }
}

function scaffold(ctx, x, r, y0, y1) {
  bridgeDeck(ctx,x,r,y0,y1);
  for (let px = x+4; px < r; px += 38) {
    const y = y0+(y1-y0)*(px-x)/(r-x);
    line(ctx,[px,423],[px,y+4],"#4a3b2b",4);
    line(ctx,[px,y+7],[Math.min(r,px+32),422],"#564632",2.7);
  }
}

function ladder(ctx,x,top,bottom) {
  line(ctx,[x-6,bottom],[x-5,top-4],"#8e7553",2.7);
  line(ctx,[x+6,bottom],[x+7,top-4],"#776144",2.7);
  for (let y=bottom-4; y>top-1; y-=10) line(ctx,[x-6,y],[x+6,y],"#b29a71",2.1);
}

function lowCeiling(ctx,x,r,y0,y1) {
  bridgeDeck(ctx,x-2,r+2,y0-7,y1-7);
  for(let px=x+6;px<r;px+=27) {
    const y=y0+(y1-y0)*(px-x)/(r-x);
    line(ctx,[px,y-7],[px+1,y-17],"#564633",3.6);
    line(ctx,[px-2,y-1],[px+2,y-1],"#c1a57b",.8);
  }
}

function icyRig(room,x,r) {return room.scene===59 && room.breakwater && x>=700 && r<=898;}

export function ground(ctx, room) {
  for (const span of room.terrain ?? []) {
    const x = span.left-room.origin, r=span.right-room.origin;
    if (icyRig(room,x,r)) continue;
    if (span.kind === 3) ladder(ctx,x,Math.min(span.y0,span.y1),Math.max(span.y0,span.y1));
    if (span.kind === 5) lowCeiling(ctx,x,r,span.y0,span.y1);
    if (span.kind === 1 || span.kind === 4) excavation(ctx,x,r,Math.max(span.y0,span.y1),room);
    if (span.kind === 2 || (span.kind === 0 && span.y0 !== span.y1)) scaffold(ctx,x,r,span.y0,span.y1);
  }
}

export function frontElevation(room, worldX) {
  const local=worldX-(room.surfaceOrigin??0),row=room.surface;
  if(!row?.length || local<0 || local>960)return 0;
  const cell=Math.max(0,Math.min(row.length-1,local*row.length/960-.5)),i=Math.floor(cell);
  return row[i]+(row[Math.min(i+1,row.length-1)]-row[i])*(cell-i);
}
