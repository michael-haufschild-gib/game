import { standTree,woodlandPlate } from "../../web/app/circles/07-violence/woodland/atlas.js";

async function painting(){
  let plate;
  for(let n=0;n<160&&!plate;n++){
    plate=woodlandPlate();
    if(!plate)await new Promise(done=>requestAnimationFrame(done));
  }
  if(!plate)throw new Error("The transparent woodland flats did not arrive");
  return plate;
}
function cut(ink,image,w,k){
  ink.clearRect(0,0,360,393);
  standTree(ink,image,k,[180,[226,299,187][k]],w.woodland_branch(42,k,0),w.woodland_branch(42,k,1));
  return ink.getImageData(0,40,360,224).data;
}
function difference(a,b){
  let moved=0;
  for(let i=0;i<a.length;i+=4){
    const shade=Math.abs(a[i]*a[i+3]-b[i]*b[i+3])/255;
    if(shade+Math.abs(a[i+3]-b[i+3])>18)moved++;
  }
  return moved;
}
export async function canopyResponse() {
  const source=await fetch("./game.wasm");
  const {instance}=await WebAssembly.instantiate(await source.arrayBuffer());
  const w=instance.exports,canvas=document.createElement("canvas"),image=await painting();
  canvas.width=360;canvas.height=393;
  const ink=canvas.getContext("2d",{willReadFrequently:true});
  const ks=[0,1,2],initial=ks.map(k=>cut(ink,image,w,k));
  w.woodland_wake(42*960+229,18);
  for(let n=0;n<6;n++)w.woodland_step(1/60);
  const first=ks.map(k=>difference(initial[k],cut(ink,image,w,k)));
  for(let n=0;n<30;n++)w.woodland_step(1/60);
  const later=ks.map(k=>difference(initial[k],cut(ink,image,w,k)));
  return {first,later};
}
