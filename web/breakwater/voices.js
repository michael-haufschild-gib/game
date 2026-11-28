const labels=[
  ["Prompt-box glass","Three navy stitches hold its frame to the broad oak lid. The last goes round twice."],
  ["Second kitchen reflection","The edge of the shaving glass can be tipped just clear of the spoon."],
  ["Broad oak lid","Two worn hollows on the flat underside match the iron feet by the long ice leaf."],
  ["Bridge rests","The two rusted feet are fixed to timber on opposite sides of the centre sheet."],
  ["Canvas dock sling","Its broad belly carries a sledge while a second strap takes a man's shoulder."],
  ["Sledge eye","The iron ring passes through the axle. A runner stands on each side of it."],
  ["Return bight","The loose length runs through the near tackle. A sheave waits on the farther bank."],
  ["Far sheave","The high wheel sends the return bight down to the little holding drum."],
  ["Dock holding drum","The arm can haul the sling tight or pay it back. The ratchet holds its last tooth."],
  ["Towline knot","Silvio has twice taken a turn round the standing rope. Each turn lets him take the load as far as the next mark."],
  ["Net recovery loop","The short loop hangs in the catching net, level with Mara’s hands when she is below the ice."],
  ["Recovery stanchion","The short purchase by the bank can lift the stock back up once its loop is in the net."],
  ["Silvio’s shaving stand","There is a straight razor in a cloth roll. It has a nick just short of the point."],
  ["Charcoal strain mark","A white vein goes through the black rubbing as the sheet bows. The long middle leaf hangs between two driven feet."],
  ["Sledge tracks","Two short tracks meet the dry boards here. There are boot marks on either side."],
  ["Belaying cleat","A second horn on the near frame takes the towline. Easing its turns brings Silvio and his runner back to the safe bank."],
  ["Freight runner","A leather loop hangs from the near runner. The frost under it carries a branching white line."],
];
export const iceWords=kind=>labels[kind-1300];
export const iceKind=kind=>kind>=1300 && kind<1317;

function mirror(w,j) {
  if(j?.kitchenExtinguished)return "Only the empty dock shows in this frame now. There is a thumb stain where Mara stopped Silvio polishing it.";
  if(w.breakwater_read(6))return "In one piece Lucia raises her wrist to her nose. In the other the same wrist has already gone. Mara can move her eye from side to side. The two little kitchens no longer meet.";
  return "Off to one side of the spoon, Lucia wipes her nose on her wrist, her hands full of pins. Silvio starts to polish the mark. Mara puts a finger on the cloth.";
}
function dressing(w) {
  const frame=w.breakwater_read(1)?"There is no lid on his prompt box. Silvio props the glass against his folded coat.":"The broad lid is back on the prompt box. Silvio opens it until Lucia’s third blue stitch takes the weight.";
  return frame+(w.breakwater_read(6)?" He turns the left half until the two ears become one, then lays his razor on the sill.":" He can see the back of his ear. He lays the razor on the sill, ready for morning.");
}
export function iceThreshold(j) {
  if(j.scene!==59 || !j.findings.has(59) || j.breakwater.gate()!==j.trail.gate)return "";
  const w=j.wasm;
  if(w.breakwater_read(7)&&w.breakwater_read(4)<2)return "The end of Silvio’s towline has caught the gate. It runs down to the lower canvas. A loose recovery loop hangs there.";
  return "A stock runner must come off the ice before this dock chain can rise. Silvio is still waiting on his towline. The broad lid or the overhead sling can carry his load.";
}
function crossing(w,kind) {
  const f=w.breakwater_read;
  if(kind===1302 || kind===1303)return f(1)?"Oak bears directly on the two old iron feet. Once the stock has passed, the box will have to do without its lid.":"The board will carry them both if the hollows underneath it rest on both feet. It will stay here for whoever has to come back.";
  if(kind===1304 || kind===1305)return f(2)?"The sling now takes the stock eye and Silvio’s shoulder together. Its returning length is still free.":"A broad strap will get the weight off the runners. Its first hook belongs in the stock eye.";
  if(kind===1306 || kind===1307)return f(2)===2?"The return passes round the far wheel. The drummer's ratchet can now hold it up.":"The return bight can lie in the throat of the far wheel. Mara can walk across alone.";
  if(kind===1308)return f(18)>.74?"The canvas has lifted the runners clear. Silvio puts one shoulder into the broad loop.":"The strap hangs in a curve. The ratchet has several more teeth in it.";
  return recovery(f,kind);
}
function recovery(f,kind) {
  if(kind===1310 || kind===1311)return f(4)===2?"The purchase brings the load back towards the near shelf. The glass stays in its frame.":"Mara has the short loop under the running gear. Its other end comes up at the low bank stanchion.";
  if(kind===1315)return "Mara takes the turn back on the near cleat. Silvio brings the runner in towards the timber." ;
  if(kind===1309)return ["Silvio is holding the two turns of the towline.","The first turn comes free. Silvio stops at the black chalk. His runners make a white line under the blue ice.","The second turn comes clear. The weight goes onto the long leaf."][f(0)];
  return f(7)?"The catch net lies below the old seam. At both ends a ladder goes back to sound timber.":"A white line advances from a footmark and retreats when the foot is lifted. The oak takes a load across both rests. The sling takes it up into the frame.";
}
export function iceLine(w,kind,j) {
  if(kind===1316)return "The white hairlines close when Mara lifts the runner. As she takes her weight off the strap, they come out again.";
  if(kind===1300&&(w.breakwater_read(0)||w.breakwater_read(7)))return "The stock has gone. Its two runners left dark lines across the old frost. Three blue threads are caught in the near one.";
  if(kind===1300)return "“I catch my ear if I shave from memory.” Silvio works a thumb under the repair. Lucia used the navy thread she kept for shoes. The last stitch went round twice.";
  if(kind===1301)return mirror(w,j);
  if(kind===1312)return dressing(w);
  if(kind===1314)return w.breakwater_read(6)?"There is no frost on the two new broken edges. Silvio has kept both pieces. The runners left two straight black tracks coming out.":"The sledge came out on its two narrow runners. Silvio's razor lies against the glass, wrapped in a rag.";
  return crossing(w,kind);
}
