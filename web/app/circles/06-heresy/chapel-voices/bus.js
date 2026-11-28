import { parts } from "./reading.js";
import { soundPart } from "./voice.js";
import { earlyReflections } from "../../../audio/dynamics.js";

export function chapelBus(audio,dry,sample,room=earlyReflections){
  const live=new Map(),pending=new Map(),tails=new Set();
  let latest=null,walls=null;
  function stop(key){
    pending.delete(key);
    const run=live.get(key);
    if(run){tails.add(run);run.stop();live.delete(key);}
  }
  function clear(){
    latest=null;pending.clear();
    for(const run of live.values())run.stop(true);
    for(const run of tails)run.stop(true);
    live.clear();tails.clear();walls?.close();walls=null;
  }
  async function open(key){
    stop(key);
    const token={},part=parts[key],began=audio.currentTime;
    pending.set(key,token);
    try{
      const take=await sample(part.file),offset=Math.max(0,audio.currentTime-began);
      if(pending.get(key)!==token || audio.state!=="running" || offset>=take.buffer.duration)return;
      if(!walls){walls=room(audio,dry);walls.room(5);}
      const run=soundPart({audio,dry,send:walls.send},take,part,latest.sites,offset,()=>{
        tails.delete(run);
        if(live.get(key)===run)live.delete(key);
      });
      live.set(key,run);
    }catch(error){
      if(pending.get(key)===token)console.warn("Chapel reading",error);
    }finally{
      if(pending.get(key)===token)pending.delete(key);
    }
  }
  function update(frame){
    if(!frame){if(latest)clear();return;}
    latest=frame;
    if(!frame.reciting)stop("voice");
    for(const run of live.values())run.follow(frame.sites);
    for(const cue of frame.cues)void open(cue);
  }
  return {update,clear,voiced:()=>live.has("voice")};
}
