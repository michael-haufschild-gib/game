const fittings=[
  ["Ash return lip","A black edge and two bright rivets. Water comes down it from the shelter roof."],
  ["Oak heel wedge","The worn hollow in this wedge is the width of the boy’s board."],
  ["Board knocker","The boy holds the wet end. His other hand is open towards the worker."],
];
export const ashboardWords=k=>fittings[k-2600];
export function ashboardLine(w,k,scene,j,placed){
  if(!placed)return ashboardWords(k)?.[1];
  if(k===2600)return w.ashboard_read(5)>.65?
    "The ash goes towards its black pocket. A clear lip of water runs along the scored oak.":
    "The first grey water has the breadth of both her feet.";
  if(k===2601)return w.ashboard_read(4)>.78?
    "The oak cheek fits beneath the far end. The boy washes one thumb across its three cuts.":
    "The wedge is short of the far end. The woman has got her heel back in her hands.";
  return "He takes his thumb off the rail, leans on his white foot, and watches her toes.";
}
