// The weather can restart at rest between visits. The two peoples' final
// arrangement belongs to the same retained receipt that Mara actually read.
export class RainCourt {
  constructor(w){this.w=w;this.present=false;}
  open(seam,leave){
    if(!this.present){this.w.raincourt_reset(seam,leave);this.present=true;}
  }
  step(dt){
    const w=this.w;
    if(!w.raincourt_tick)return;
    const seam=w.meter(2),leave=w.meter(3)?w.meter(8):0;
    this.open(seam,leave);w.raincourt_tick(dt,seam,leave);
  }
  picture(room){
    const w=this.w;
    if(room.scene!==14 || !w.raincourt_count)return null;
    this.open(room.gate,room.complete?room.seatShadowX:Number(room.passed));
    if(this.stones?.buffer!==w.memory.buffer){
      this.stones=new Float32Array(w.memory.buffer,w.raincourt_stones(),w.raincourt_count()*4);
      this.joints=new Float32Array(w.memory.buffer,w.raincourt_joints(),w.raincourt_bones()*2);
    }
    return {stones:this.stones,joints:this.joints};
  }
}
