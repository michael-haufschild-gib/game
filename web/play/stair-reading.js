function outerTread(wasm) {
  const gap=wasm.meter(4)-wasm.meter(5);
  if(Math.abs(gap)<4)return "The outer tread meets the worn lip of the landing. Both surfaces are level.";
  return gap>0 ? "The outer tread is below the lip. The rope above it still bears slack."
    : "The tread has climbed above the lip. The scuff on the landing is below Mara’s boot.";
}

export function stairContact(wasm,prop) {
  const locked=wasm.prop(5,4)===2;
  if(prop.id===5) {
    if(locked)return "The tooth seats in its iron socket. Mara lets go. The middle tread stays down and the rope above the last tread draws tight.";
    if(wasm.prop(5,6))return "The tooth swings clear. The middle tread can now travel under load again.";
    const gap=wasm.prop(5,2)-wasm.prop(3,2);
    if(gap<12)return "Mara tries the tooth. It scrapes the underside of the socket. The tread has a little farther to descend.";
    return "Mara swings the tooth against bare timber. The iron socket travels with the middle tread, well above her hand.";
  }
  if(prop.id===6)return locked?outerTread(wasm):"The landing bears a pale boot mark. Below it the outer tread hangs from a second rope.";
  if(prop.id===3)return locked?"The pin is through the middle tread. Mara can feel the outer line tugging at its hook.":
    "A square iron socket is bolted to the moving side of this tread. The tooth on the post is at the height of the pale chalk mark.";
  return "";
}

export function stairPlacement(room,wasm,id) {
  if(room!==2 || id>1)return "";
  const at=wasm.save(id);
  if(at===0)return "The bag stays on the boards. Its cord hangs clear of all three hooks.";
  const locked=wasm.prop(5,4)===2;
  if(locked && at===2)return "The pinned tread stays where it is. The load takes up the second line and the outer tread starts to climb.";
  if(locked && at===3)return "The last tread sags under the bag. The pale landing stays where it was.";
  if(locked)return "The pin holds the middle tread. This hook still belongs to the first hauling line.";
  if(at!==1)return "The rope pulls against the first tread. The little socket on the middle tread sits higher than the pawl.";
  if(id===0)return "The left tread gives a little under the dry bag. The socket stops short of its chalk mark.";
  if(wasm.save(0)!==0)return "Both sides of the line pull tight. The middle socket stops above the tooth.";
  return "The wet bag takes the left tread down. The iron socket descends with the middle tread towards the waiting tooth.";
}
