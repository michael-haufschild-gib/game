import { bar,oval } from "../../../scenery/kit/contact-surfaces.js";
const entries=[
 ["Red stern of the fishing punt","Vanna slaps the red plank with the flat of her hand. She has one shoe full of river. At the other end a hand slaps back."],
 ["Red bow against the landing","The worn paint goes the whole way to Vanna’s hand. The fork in the landing is just wide enough to hold it."],
 ["Berto’s striped pad","A little water escapes between his fingers. There are three small, round holes in the board inside the boat."],
 ["Cork-faced cover","Vanna holds the board by its dry end. Three dark corks fit three bored holes. “I promised him this boat back dry.”"],
 ["Three inlet holes","A fish turns sideways against the white of Berto’s wrist. There is scarcely a finger’s length of water between its back and the red strake."],
 ["Empty fish creel","The wicker is open to the river. One end of the handle fits inside the crook of his arm."],
 ["Berto's free forearm","Berto holds his elbow out and keeps the other hand against the old pad. “She wouldn't lend it to me last winter.”"],
 ["Work at the next landing","The cork shows above the water. The red strake has stopped knocking against the boards."],
];
export const gunwaleWords=k=>entries[k-3800];
function atHull(f,k){
  if(k<=3801 && f(15)===1)return "The punt kicks hard in the fork. Brown water squirts from under his palm and strikes Vanna’s shoe.";
  if(k<=3801 && f(0))return "Vanna puts her hip against the red strake. It stays in the fork when Mara lets go.";
  if(k===3802 && f(1))return "Berto lifts the pad. Three perch turn under its dark edge. “My holes,” he says. Vanna has brought the cover as far as her knee.";
  return "";
}
function atWell(f,k){
  if(k===3803 && f(2)===1)return "The cover takes the holes. Berto tips the three fish out into the running water, then reaches for something to bail with.";
  if(k===3805 && f(2)===2)return "He dips the mouth of the basket. The fish knock its side three times. Vanna pushes the cork in with the heel of her hand.";
  if([3803,3805].includes(k)&&f(15)===4)return "The loose end tips into the boat. Vanna catches it before it can float away.";
  if(k===3807)return f(2)===1?"Berto ships the oar. Vanna dips the other blade. Three little wakes split below the gunwale.":"The fish move to the low side of the creel. Berto feels for the bottom hoop. Vanna takes half the weight before he asks.";
  return "";
}
export function gunwaleLine(w,k){
  const f=w.gunwale_read;
  return atHull(f,k)||atWell(f,k)||gunwaleWords(k)?.[1];
}
export function gunwaleDistance(p,_props,x,y){
  const q=[x-p.x,y-p.y];
  if(p.kind<=3801)return bar(q,[-13,1],[12,-1],4);
  if(p.kind===3803 || p.kind===3804)return bar(q,[-8,1],[8,-1],5);
  return oval(q,0,0,p.kind===3805?13:8,p.kind===3805?12:6);
}
