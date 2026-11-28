import { companyAt,companyRecord,startFolk } from "./company.js";
const sites=new Set([10,11,12,13]);
const stable=wasm=>Array.from({length:6},(_,i)=>wasm.windwalk_get(i));

function restoreRig(wasm,data,frontier){
  const parts=data?.rig;
  if(data?.version!==1 || !Array.isArray(parts) || parts.length!==6 || !parts.every(Number.isFinite))return;
  const [reef,marks,branch,stroke,angle,speed]=parts;
  const inRange=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  if(!inRange(marks,3)||!inRange(branch,2))return;
  const knots=marks+4*branch+(data.served===true?16:0);
  wasm.windwalk_restore(reef,knots,stroke,angle,speed,frontier);
}

export class Windwalk {
  constructor(wasm,record,frontier){
    this.w=wasm;
    if(!wasm.windwalk_restore)return;
    wasm.windwalk_reset(frontier);
    restoreRig(wasm,record?.windwalk,frontier);
    // Resettle riders on the restored leaf before they take a new step.
    startFolk(wasm,record,frontier);
  }
  save(){
    if(!this.w.windwalk_get)return undefined;
    return {version:1,rig:stable(this.w),served:Boolean(this.w.windwalk_get(14)),company:companyRecord(this.w)};
  }
  tick(j,dt){
    if(!this.w.windwalk_step)return;
    this.w.windwalk_exposed(Number(j.findings.has(10)));
    const guide=Math.floor(j.guide.x/960);
    if(sites.has(j.scene))this.w.windfolk_step(dt,j.trail.x,j.trail.frontier);
    if([j.scene,guide,...j.trail.visible()].some(i=>i===10||i===11))this.w.windwalk_step(dt);
  }
  picture(scene){
    if(!sites.has(scene)||!this.w.windwalk_get)return null;
    const read=this.w.windwalk_get;
    return {reef:read(6),witness:read(1),branch:read(2),stroke:read(11),served:Boolean(read(14)),company:companyAt(this.w,scene),
      tipX:read(7)-scene*960,tipY:read(8),air:read(9),tryLift:read(10),tension:read(12),potLift:read(13),aboard:Boolean(read(15))};
  }
}
