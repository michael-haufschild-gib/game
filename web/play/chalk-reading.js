function timber(wasm) {
  const short=wasm.save(0),long=wasm.save(1);
  if(!short && !long)return "Both mortises are empty. Two pin scratches run across the back of the flat at the height of its chalk cross.";
  if(!short || !long)return "Mara puts her palm to the door. One timber holds the flat from this side. On the other side of its foot the second mortise is still empty.";
  if(wasm.meter(0)<.75)return "Both timbers have taken weight. The chalk crosses at the foot and at shoulder height do not both meet the hanging plumb line.";
  const dx=wasm.meter(4)-wasm.meter(5);
  if(Math.abs(dx)>9)return dx<0?"The flat holds when Mara leans on it. The dark edge on the wall falls to the left of the hinge.":
    "The flat holds when Mara leans on it. The dark edge on the wall falls to the right of the hinge.";
  return "Both pins bear against the flat. Its dark edge lies along the hinge. A seam opens under Mara’s thumbnail.";
}

export function chalkContact(wasm,p) {
  if(p.id===4)return timber(wasm);
  if(p.kind===17)return "A foot mortise. Mara feels a bevel the width of a brace. A second socket cut at a different distance has the same bevel.";
  return "";
}

export function chalkPlacement(room,wasm,id) {
  if(room!==3)return "";
  if(id<2 && !wasm.save(id))return "The timber settles loose on the boards. Its bevel has found no seat.";
  if(id===3 && wasm.meter(0)<.75)return "The strip of shadow travels across the wall. At the foot of the flat, the carpenter’s chalk marks still do not hold together.";
  return timber(wasm);
}
