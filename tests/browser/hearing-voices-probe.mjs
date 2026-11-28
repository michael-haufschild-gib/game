import { recording } from "../../web/app/audio/mixer.js";
import { contactGain } from "../../web/app/audio/dynamics.js";
import { utterance } from "../../web/app/circles/05-wrath/acoustics/bus.js";
import { drawVellum } from "../../web/app/circles/05-wrath/acoustics/acting.js";
import { paths } from "../../web/app/circles/05-wrath/acoustics/geometry.js";

async function original(ctx,role){
  const response=await fetch(recording("acoustics/"+role));
  const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
  return {buffer,trim:contactGain(buffer)};
}
function energy(track){
  let sum=0,upper=0,peak=0;
  for(let i=1;i<track.length;i++){
    sum+=track[i]**2;upper+=(track[i]-track[i-1])**2;peak=Math.max(peak,Math.abs(track[i]));
  }
  return {rms:Math.sqrt(sum/track.length),edge:Math.sqrt(upper/Math.max(sum,1e-14)),peak};
}
async function render(take,s,ear,port){
  const rate=22050,ctx=new OfflineAudioContext(2,Math.ceil(rate*(take.buffer.duration+.16)),rate);
  const warmth=ctx.createBiquadFilter(),room=ctx.createGain();
  warmth.type="lowpass";warmth.frequency.value=3200;warmth.Q.value=.5;warmth.connect(ctx.destination);
  room.gain.value=0;room.connect(warmth);
  const sound=utterance(ctx,warmth,room,take,0,()=>{});
  const shapes=paths(s,...ear);
  sound.move(shapes.map((p,i)=>port<0||port===i?p:{...p,gain:0}));
  const buffer=await ctx.startRendering();
  return [0,1].map(i=>energy(buffer.getChannelData(i)));
}
function reedInk(s,room){
  const canvas=document.createElement("canvas");canvas.width=960;canvas.height=540;
  const c=canvas.getContext("2d",{willReadFrequently:true});
  drawVellum(c,{scene:room,started:true,hearing:{phase:1},acoustics:s});
  const x=room===30?762:1,y=room===30?282:341;
  return c.getImageData(x,y,38,24).data;
}
function changed(a,b){
  let count=0;
  for(let i=0;i<a.length;i+=4)if(Math.abs(a[i+3]-b[i+3])+Math.abs(a[i]-b[i])>20)count++;
  return count;
}
export async function projected(cases){
  const [open,west,east]=cases,site=30*960,ear=[site+783,388];
  const take=await original(new OfflineAudioContext(1,128,22050),"officer");
  const measure=(s,at,port)=>render(take,s,at,port);
  const free=await measure(open,ear,1),blocked=await measure(west,ear,1);
  const nearby=await measure(open,[site+840,388],-1),distant=await measure(open,[site+1090,388],-1);
  const left=await measure(open,[site+960,388],0),right=await measure(open,[site+750,388],0);
  return {free,blocked,nearby,distant,left,right,westPixels:changed(reedInk(west,30),reedInk(east,30)),
    eastPixels:changed(reedInk(west,31),reedInk(east,31))};
}
