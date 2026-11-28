const seam=["one stitch","two stitches","three stitches"];
export const lettering=["SALT","FLOUR","CHAFF"];
const fold=["Soft dust fills the crease in her thumb.","A shell catches on her cuff. It has a hollow back.",
  "Something hard ticks twice against her nail."];
const trace=["The cloud pastes itself to the glass. A dab of that will close a cut in dough.",
  "The little boat of skin floats back to Mara’s fingertip. “Feel the hollow in its back,” says the miller. “The wide wire catches those.”",
  "The corners strike the bottom. The grains grow small and the water clears."];

function specimen(w){
  const wet=w.meter(7);
  if(!wet)return "The glass holds clear water. The miller folds Mara a scrap of clean paper. “Bring me what comes out from under a label.”";
  if(wet===1 && w.meter(10)<.55)return "The pale dust opens like milk where the paper touches the water. The miller rubs finger and thumb together.";
  if(wet===2 && w.meter(8)>.08)return "The two hollow skins turn over in the glass and start back up. The miller lifts his hand with them.";
  if(wet===3 && w.meter(8)<.93)return "Two hard white corners fall through the water. He puts his head on one side to hear them strike the glass.";
  return trace[wet-1];
}
function scale(w){
  if(w.meter(2)>.12 && w.meter(16)<.045)return "The head is open again. Its first water has yet to reach the cork at the scale.";
  if(w.meter(2)>.12)return "Moving water holds up the cork under the scale. “I can feel it pushing against my thumb.”";
  if(w.meter(16)>.045)return "The gate is down. Water is still running away under the cork. The heel of the scale is creeping.";
  if(w.meter(4)>.66)return "The heel has gone below the old delivery cut. He lets the load down gently. “Too heavy for a baker’s measure.”";
  if(w.meter(4)<.55)return "The race below the cork is drained. His thumb finds the old cut below the empty space left by the heel.";
  return "The race below the cork is drained. The heel and the old baker’s cut meet under his thumb.";
}
function net(w,id){
  const fine=id===1,home=w.save(id);
  if(home===2)return (fine?"The fine cloth hangs from the balance. ":"There is daylight between every crossing of this wire. ")+scale(w);
  if(home===1 && !fine && w.meter(1)>.66)return "The coarse wire holds a fistful of empty skins. Beyond it the flume runs clear.";
  if(home===1 && fine)return "The fine cloth lies against the first hook. The skins skate past its narrow mouth. The miller hears them in the drain.";
  return fine?"The fine basket has a flour cloth sewn inside it. A cork hangs from the heel of the weighing hook.":
    "The wide basket has an upstream mouth. A husk will lodge in the wire. Water and flour can pass.";
}
function label(w,i){
  const kind=i+1,where=w.save(2+i),held=w.meter(41);
  const brass="The brass says "+lettering[i]+". ";
  if(i===0 && w.meter(12))return "The false SALT tag lifts. Two cuts together, one apart. The same cuts are on his oven measure and on the delivery slip.";
  if(i===1 && where===1)return w.meter(9)>.01?"The knot opens over the flume. The first hollow skins rattle into the running water.":
    "The two-stitch sack is open at the feeder. A husk hangs on the lip of the shut water gate.";
  if(held===0)return "She shakes the folded scrap back into its own sack. "+brass+"The glass still holds its last trial.";
  if(held!==kind)return "Her paper still holds the "+seam[held-1]+" pinch. This is "+seam[i]+". “Keep them apart. My cup is the clear one.”";
  const detail=where===2 || where===3?basketTrial(w,where):" The wet glass is on the low table.";
  return brass+fold[i]+" Mara folds a pinch into her apron."+detail;
}
function basketTrial(w,where){
  const peg=w.save(where-2);
  if(peg===0)return " The basket rests on its own board. The miller’s balance is carrying none of this weight.";
  if(peg===1)return " The hook under this basket is fixed. The weighing hook is the one with a cork on its heel.";
  if(w.meter(1)<.66 && w.meter(2)<.12)return " The miller tests the catch. “I can still feel husks beside the flour. What came down the race?”";
  return " "+scale(w);
}
function feeder(w){
  if(w.meter(11))return w.meter(9)>.01?"Husks feed out below the open sack. The left hook is the first thing the current reaches.":
    "The feeder mouth is open over a quiet channel. Its skins are waiting on the lip.";
  if(w.save(3)===1)return "The stitched sack sits above the water. Its lower mouth is still tied behind the new brass label.";
  const wrong=[0,2].find(i=>w.save(i+2)===1);
  if(wrong!==undefined)return "The "+seam[wrong]+" sack blocks the wooden throat. He listens. “No rattle of husks.” Its sampling hem is still accessible.";
  return "A sack will rest neck-down in this wooden throat. Water comes in beneath it. “I need the skins out before I weigh for the oven.”";
}
export function breadContact(w,p){
  const id=p.id;
  if(id<2)return net(w,id);
  if(id<5)return "Mara feels "+seam[id-2]+" under a brass tag marked "+lettering[id-2]+". “They sewed those on after I signed,” says the miller. “My flour has to make bread.”";
  if(id===5 || id===12)return scale(w);
  if(id<=8)return p.interactive?label(w,id-6):"The settled brass still says "+lettering[id-6]+". The miller keeps his original cut under the wicket.";
  if(id===9)return "His two close cuts and one apart match the marks on the oven measure. The delivery counted here went into bread.";
  if(id===10)return specimen(w);
  if(id===13)return feeder(w);
  return "His knuckle catches on the upstream peg. The current runs from this hook down to the cork on the weighing hook.";
}
function landed(w,i){
  const where=w.save(i+2);
  if(where===1)return feeder(w);
  if(where===4)return "She sets the sack on a dry rest beside the glass. A pinch drops into the water. Its dry twin stays on the leaf.";
  if(where>=2)return net(w,where-2);
  return "She sets the "+seam[i]+" sack back on its board. The new brass tag taps the old stitching.";
}
function blockedSocket(w,id,aim){
  if(!aim || id>=5)return false;
  const sockets=id<2?[11,12]:[13,0,1];
  return sockets.some((prop,i)=>{
    if(Math.hypot(w.prop(prop,1)-aim.x,w.prop(prop,2)-aim.y)>27)return false;
    return w.save(id)!==i+1 && (id<2?[0,1]:[2,3,4]).some(other=>other!==id && w.save(other)===i+1);
  });
}
export function breadPlacement(room,w,id,aim){
  if(room!==15 || id>5)return "";
  if(blockedSocket(w,id,aim))return "There is already a load in that seat. The miller feels the first one stay in place.";
  if(id<2)return net(w,id);
  return id===5?scale(w):landed(w,id-2);
}
