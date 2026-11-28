import { swingBell,bronze } from "../../web/app/game/compose/bronze.js";
import { houseURL } from "../../web/app/boot/paths.js";
import { dryLimbs } from "./jetty-figures-probe.mjs";
import { contactGain } from "../../web/app/audio/dynamics.js";
import { sing } from "../../web/app/circles/05-wrath/jettyvoices/voice.js";
import { ironAt } from "../../web/app/circles/05-wrath/jettyvoices/bronze.js";
import { resumeBell } from "./jetty-retirement-probe.mjs";
import { fundamental } from "./jetty-pitch-probe.mjs";
async function decode(a,clip){
  const res=await fetch(houseURL("assets/audio/"+clip+".mp3"));
  return a.decodeAudioData(await res.arrayBuffer());
}
async function hear(buffer,n,source,listener){
  const a=new OfflineAudioContext(2,Math.round(44100*.38),44100),sleep=a.createGain();
  sleep.gain.value=0;sleep.connect(a.destination);
  const take={buffer,trim:contactGain(buffer)};
  const v=sing(a,a.destination,sleep,take,n,()=>{});v.follow(n,source,listener);
  const out=await a.startRendering();
  const stereo=[0,1].map(i=>{
    const data=out.getChannelData(i);
    return Math.sqrt(data.reduce((v,f)=>v+f*f,0)/data.length);
  });
  return {stereo,hz:fundamental(out.getChannelData(0),out.sampleRate)};
}
async function metal(){
  const im=new Image();im.src=houseURL("assets/props/bell.webp");await im.decode();
  return bronze(im);
}
function painted(m,s){
  const c=document.createElement("canvas");c.width=124;c.height=120;
  const ctx=c.getContext("2d");ctx.translate(62,4);swingBell(ctx,m,...ironAt(s));
  return ctx.getImageData(0,0,c.width,c.height).data;
}
function changed(a,b){
  let n=0;
  for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+3]-b[i+3])>40)n++;
  return n;
}
export async function readJetty({s,ring}){
  const a=new OfflineAudioContext(1,800,44100);
  const n=s.notes.find(p=>p.role==="neri"),buffer=await decode(a,n.clip),from=s.sources.neri;
  const left=await hear(buffer,n,from,[from[0]-65,from[1]]);
  const right=await hear(buffer,n,from,[from[0]+65,from[1]]);
  const far=await hear(buffer,n,from,[from[0]+670,from[1]]);
  const m=await metal(),ringPixels=changed(painted(m,ring),painted(m,{beat:3,age:5}));
  const retirement=await resumeBell(ring,await decode(a,"jettyvoices/tongue"));
  const scale=[left.hz];
  for(const hz of [261.626,246.942])scale.push((await hear(buffer,{...n,hz},from,from)).hz);
  return {left:left.stereo,right:right.stereo,far:far.stereo,scale,ringPixels,farMouthPixels:dryLimbs(),retirement};
}
