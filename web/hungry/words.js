const words=[
 ["Vica’s dented meal cup","A dent fits the cloth on Vica’s thumb. She turns the brighter side towards Tessa. Between them they have one crust."],
 ["Tessa’s bread fork","Tessa saved the heel for the knife sharpener. The crust is hard enough to let the two prongs stand in it."],
 ["Notched serving shelf","The boards under the rolled lip are dark at one spot. Tessa rubs at the stain with a knuckle."],
 ["Last-scraping spoon","After the standing ladle rests, the women can still reach into its cooking pot. One spoonful fits inside the curled tin."],
 ["Rolled tin return","A little meal stays under the rim when the trough receives a full ladle. Its dark trail leads to this lip."],
 ["Vica’s wrapped hand","Vica holds a blade with that strip of wool. A cup fits inside the fold without burning her hand."],
 ["Tessa’s hand on the fork","“I thought she'd be back before it went hard.” She has brought the heel on its fork. Vica has come back with her cup."],
];
export const hungryWords=k=>words[k-2800];
function received(f){
  if(f(15)===1)return f(5)
    ?"Vica takes the warm cup. Tessa leaves the soaked heel on its fork for the next pair of hands at the stove."
    :"Vica closes her wrapped hand around the warm cup. Tessa slides the dry heel off her fork and puts it in her apron.";
  if(f(15)===2)return f(4)
    ?"Tessa wraps the bread. Vica sets her filled cup squarely on the board where the next shift can find it."
    :"The wet bread bends between the tines. Tessa folds it up. Vica makes room for it in the dry centre of the supper lid.";
  return "";
}
const traces=[
  [4,"The cup holds a mouthful of the same soup that went into the trough. Its dent stands clear above the surface."],
  [5,"The pointed end has drunk enough to sag over the tines. The piece near Tessa’s thumb is still sound."],
  [13,"The last drop shone in the gap between two boards. Vica felt for it with the back of an empty cup."],
  [6,"A spoon of hot soup covers the dark back of the little dipper. The wheel-water still runs clear in its own channel."],
];
export function hungryLine(w,k){
  const f=w.hungry_read;
  if(!f)return "";
  const shared=received(f);if(shared)return shared;
  const trace=traces[k-2800];if(trace&&f(trace[0]))return trace[1];
  return hungryWords(k)?.[1]??"";
}
