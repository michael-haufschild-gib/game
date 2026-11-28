function glass(w) {
  if(!w.save(5))return "The boot bobs on its string. The thin line in the glass stays put. Something fibrous hangs from the lower brass mouth.";
  if(Math.abs(w.meter(8)-w.meter(4))>2.5)return "A bubble rises through the glass. The little meniscus climbs towards the water in the boot tank.";
  return "The thin line in the glass moves with the boot. Mara lays a wet thumb across the mark and takes its height.";
}

function shelf(w) {
  const gap=w.meter(5)-w.meter(7);
  if(gap>6)return "The edge of the shelf disappears under the water. The boot floats higher than the board.";
  if(gap < -6)return "Light shows under the edge of the shelf. Water knocks against the timber below it.";
  if(!w.save(5))return "The shelf kisses the water. Above the mud in the sight glass the little float still hangs loose on its chain.";
  if(Math.abs(w.meter(4)-w.meter(7))>2.5)return "The board lies level with one tank. Across the iron gate the boot is at a different height.";
  return "Water laps the end grain. The float pulls the keeper free and the short gangplank starts to fall.";
}

function channel(w) {
  if(w.meter(2)<.25)return "Mara feels the gate knock into the bottom of its guides. The water stands at a different height on either side.";
  if(w.save(2)<.97)return "Water runs through the open gate. Overhead the pump pours it back into the boot tank.";
  if(Math.abs(w.meter(4)-w.meter(7))>2.5)return "A current passes under the gate. The boot sinks a little lower each time Mara looks.";
  return "The gate stands open. A last eddy touches the boot. Both tanks now reach the same mark.";
}

function rake(w,aim) {
  if(w.save(5))return "Mara draws up a wad of black weed threaded with red wool. Water runs from the lower mouth into the glass.";
  if(!aim)return "The little iron hook is sharp on its inside edge. A fine return cord runs from its handle to the wall.";
  if(Math.hypot(aim.x-439,aim.y-334)<=28)return "The iron rings against the upper mouth and comes out clean. A strand trails from its twin farther down.";
  if(Math.abs(aim.x-439)<23)return "The iron scratches the face of the glass. The weed is inside the brass mouth at its foot.";
  return "The cord winds back. The hook comes up clean. The weed still hangs from the foot of the glass.";
}

export function gaugeContact(w,p) {
  if(p.id===0)return rake(w);
  if(p.id===4)return "Mara tugs the boot by its string. There is a fishing weight in its toe. Nobody was wearing it.";
  if(p.id===5)return glass(w);
  if(p.id===7)return "Mara puts a finger into the upper mouth. Cold brass. Through the glass she sees a strand of wool caught lower down.";
  if(p.id===8)return w.save(5)?"Water enters the clean lower mouth.":"The lower mouth swallows Mara’s fingertip to the first joint. The black weed catches on her nail.";
  if(p.id===6 || p.id===3)return shelf(w);
  return "";
}
export function gaugePlacement(room,w,id,aim) {
  if(room!==4)return "";
  if(id===0)return rake(w,aim);
  if(id===1 || id===2)return channel(w);
  if(id===3)return shelf(w);
  return "";
}
