const seeds=[0x14551,0x15667,0x16529,0x26149,0x44689,0x14517];

function exposure(w,slot){
  const read=i=>w.hearth_read(slot,i);
  return {power:read(0),cx:read(1),cy:read(2),spreadX:read(3),spreadY:read(4),
    exhaust:read(5),revision:read(6),bedPower:read(8)};
}

export class GasField{
  constructor(w,slot,feed,draft){
    this.w=w;this.slot=slot;
    if(slot<5)w.hearth_install(slot,seeds[slot]);
    else w.hearth_reset(slot,seeds[slot]);
    // These furnaces were already working before the traveller arrived.
    // A cold receiver, in contrast, starts with no glowing bed.
    if(feed>0)for(let i=0;i<8;i++)w.hearth_step(slot,1/6,feed,draft);
    this.heat=exposure(w,slot);
    this.feed=feed;this.draft=draft;this.settling=0;
  }
  step(feed,draft,dt,reduced){
    if(feed!==this.feed || Math.abs(draft-this.draft)>.025){
      this.settling=feed>0?1.7:4.5;
      this.feed=feed;this.draft=draft;
    }
    if(dt<=0 || (reduced && this.settling<=0))return;
    this.w.hearth_step(this.slot,dt,feed,draft);
    this.settling=Math.max(0,this.settling-dt);
    if(this.w.hearth_read(this.slot,6)!==this.heat.revision)this.heat=exposure(this.w,this.slot);
  }
  image(){
    if(!this.canvas){
      this.canvas=document.createElement("canvas");
      this.canvas.width=this.w.hearth_width();this.canvas.height=this.w.hearth_height();
      this.ctx=this.canvas.getContext("2d");
      this.pixels=this.ctx.createImageData(this.canvas.width,this.canvas.height);
    }
    if(this.printed!==this.heat.revision){
      const address=this.w.hearth_pixels(this.slot),buffer=this.w.memory.buffer;
      if(this.borrowed?.buffer!==buffer || this.borrowed.byteOffset!==address)
        this.borrowed=new Uint8Array(buffer,address,this.pixels.data.length);
      this.pixels.data.set(this.borrowed);
      this.ctx.putImageData(this.pixels,0,0);
      this.printed=this.heat.revision;
    }
    return this.canvas;
  }
}
