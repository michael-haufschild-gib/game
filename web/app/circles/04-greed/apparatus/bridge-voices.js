export function bridgeContact(w,p){
  if(p.id===8)return w.meter(10)?"Silvio comes to the worn leather loop. He puts both heels down when he reaches it.":"Silvio lifts his hand from the rail.";
  if(p.id===9)return "The other leaf hangs from a chain fixed to the bank. Its nose hangs below the wheels.";
  if(p.id===10)return w.meter(12)===2?"The carter gives his wheel a turn. It runs without a knock.":"The carter turns the wheel on his knee. His thumb slips into the empty bronze socket.";
  if(p.id===6)return "A thumb would pass through both punch marks if the trolley brought the private receipt across.";
  return "";
}
export function bridgePlacement(scene,w,id){
  if(scene!==27)return "";
  if(id===0)return w.prop(0,4)===2?"The treasury weight hangs past the white stroke on the heel.":"The weight slides inward. The nose dips as the load approaches.";
  if(id===1)return wheels(w);
  if(id===2)return w.prop(2,4)===2?"The shoe catches the first pair of wheels. Silvio tests the slack in the joining chain.":"The shoe falls out of its notch. The iron tyre has to bear against it.";
  if(id===3)return bearing(w);
  if(id===4)return w.meter(8)?"The pin rings through both leaves. The chain takes the strain.":"A dark band travels up the seating plan. Its two marks stand apart.";
  if(id===5 && !w.meter(9))return "The cart’s two wheels have left no prints on this bank. The lower sheet is still folded.";
  return "";
}
function wheels(w){
  if(w.meter(9))return "Two tracks run through the dust on the east bank. The cart keeps the wood bowed until its back wheel comes off.";
  return w.prop(1,1)>541?"The first axle knocks against the joining plate. The far chain hangs loose.":"The return line draws taut. A wooden shoe lies beside the last rail nail.";
}
function bearing(w){
  if(w.meter(12)===2)return "The carter pushes the casting home. The wheel spins on his palm and he sets it down on its own rim.";
  return w.meter(12)===1?"The brass rests in the hanging cup. The far nose draws level with the chalk stripe.":"The carter rubs the wheel’s empty socket with his cuff.";
}
