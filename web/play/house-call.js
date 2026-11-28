export const returnLine={x:272,y:346};
const length=25;
const closeAt=.55;
const ease=t=>t*t*(3-2*t);

export class HouseCall {
  constructor(wasm) {
    this.w=wasm;
    this.age=0;
    this.stroke=0;
    this.sounded=false;
    this.impactAge=null;
    this.heardGallery=false;
    wasm.callbell_reset();
  }
  get working() {return this.age<closeAt;}
  tick(dt,notify) {
    const steps=Math.max(1,Math.ceil(dt*120-.00001));
    for(let i=0;i<steps;i++){
      const step=dt/steps;
      this.age+=step;
      this.stroke=this.working?ease(Math.min(1,this.age/.45)):0;
      const impact=this.w.callbell_step(step,this.stroke);
      if(impact>1.6 && !this.sounded) {
        this.sounded=true;
        this.impactAge=this.age;
        notify({type:"bell",impact});
      }
      if(this.sounded && !this.heardGallery && this.age-this.impactAge>=1.45){
        this.heardGallery=true;
        notify({type:"shades",voice:"sigh",worldX:610,strength:.32});
      }
    }
  }
  picture() {
    const slack=this.working?this.stroke:Math.exp(-Math.max(0,this.age-closeAt)*9);
    return {age:this.age,afterStrike:this.impactAge===null?-1:this.age-this.impactAge,lineY:returnLine.y+length*slack,
      shell:this.w.callbell_angle(0),tongue:this.w.callbell_angle(1)};
  }
  pose() {
    if(!this.working)return null;
    return {room:0,mode:"pull",tool:"hand",phase:"operate",load:.6,contacted:true,progress:this.stroke,
      handWorldX:returnLine.x,handY:returnLine.y+length*this.stroke,facing:1};
  }
}

export function takeBell(play,dt) {
  const call=play.houseCall;
  if(!call)return false;
  const occupied=call.working;
  call.tick(dt,play.notify);
  if(call.age>=3.2)play.houseCall=null;
  return occupied;
}

export function openCall(wasm,started,age) {
  if(started && (!Number.isFinite(age) || age<0 || age>=closeAt))return null;
  const call=new HouseCall(wasm);
  if(started && age>0)call.tick(age,()=>{});
  return call;
}
