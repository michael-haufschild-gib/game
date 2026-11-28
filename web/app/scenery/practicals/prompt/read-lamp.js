export function lampContact(w,p) {
  if(p.kind!==841 && p.kind!==842)return "";
  if(w.meter(8))return "The keeper has dropped. The press now holds the lamp. Its empty weight has gone from Mara’s hip.";
  if(p.kind===841 && !p.interactive)return "The brass ring is overhead. The running end can pay it back into Mara’s hand.";
  if(!w.meter(9))return "The iron hook is empty. Silvio’s light hangs from Mara’s hand again.";
  return w.prop(8,2)<229?"The two brass rims are concentric. A path of light reaches the carriage.":
    "Silvio’s lamp hangs from the iron hook. Its light falls below a dark round lens. A rope crosses to the far upright.";
}
