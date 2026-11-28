import { createJettyBus } from "../../web/app/circles/05-wrath/jettyvoices/bus.js";

function watch(context){
  const events={starts:[],stops:[],cut:0},create=context.createBufferSource.bind(context);
  context.createBufferSource=()=>{
    const node=create(),start=node.start.bind(node),stop=node.stop.bind(node),cut=node.disconnect.bind(node);
    node.start=(when,offset)=>{events.starts.push(offset);return start(when,offset);};
    node.stop=when=>{events.stops.push(when-context.currentTime);return stop(when);};
    node.disconnect=()=>{events.cut++;return cut();};
    return node;
  };
  return events;
}
export async function resumeBell(ring,buffer){
  const a=new AudioContext(),sink=a.createMediaStreamDestination(),events=watch(a);
  let deliver;
  const decoded=new Promise(resolve=>{deliver=resolve;});
  const bus=createJettyBus(a,sink,sink,()=>decoded);
  const at=ring.sources.tongue[0],later={...ring,notes:ring.notes.map(n=>({...n,age:.73}))};
  try{
    await a.resume();
    bus.update(ring,at,423);bus.clear();
    await a.suspend();deliver({buffer,trim:1});await decoded;
    await a.resume();
    const abandoned=events.starts.length;
    bus.update(later,at,423);await decoded;bus.update(later,at,423);
    bus.clear();
    return {abandoned,starts:events.starts,stoppedAfter:events.stops.at(-1),disconnected:events.cut};
  }finally{bus.clear();await a.close();}
}
