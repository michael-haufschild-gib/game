const WORDS=[
 ["Blue milk jug","Tip the spout over the old bread. A small crease in the glaze shows how much usually goes in."],
 ["Linen wringing tail","The dripping cloth can draw excess milk away from the bread."],
 ["Dough roller","The pin runs between two dark handles. A pale streak of flour follows its belly across the board."],
 ["Stove draught","Fine bubbles gather beside the iron door. A stroke to the right lets the fire draw."],
 ["Perforated skimmer","The deep spoon takes a floating dumpling. Two empty hands wait beside the kitchen pot."],
 ["Broth pot","Bread dumplings rise as they cook. The fattest print takes longer."],
 ["Ada’s chipped bowl","Ada has given Giacomo the same chipped bowl for eleven years."],
 ["Giacomo’s tasting bowl","Giacomo turns it until his mouth can reach the good side. He knows exactly where the chip is."],
 ["Dividing lip","A double-ended gutter joins the deep, light copper can to a smaller, heavy earthen one."],
 ["Copper lid","The rim has a long dent. Only the broad copper can has a matching lip."],
 ["Copper stock can","The high fill scratch runs close to its open rim. The cart has a low nest for this can."],
 ["Stoneware jar","The empty jar already pulls the beam down. Its rope has left a pale band around the belly."],
 ["Beech carrying beam","The squared end fits the cart axle. The worn hollow fits the two shoulder slings."],
 ["Cart axle cradle","Most of the copper can’s weight can sit over this hub. A rise in the floor pitches the load."],
 ["Shoulder slings","They fit Ada and Giacomo. Suspended this way the two cans must balance without a lid."],
 ["Sliding lifting eye","A dark plum-shaped hollow marks the old centre of load. The earthen jar is the heavier empty vessel."],
 ["Supper shaft","Ada and Giacomo take the weight. The smallest pull on the stone rise tells the hands which side is heavy."],
 ["Serving spoon","The first clean bowl waits on the stone crest. It is chipped on the side facing Giacomo."],
 ["Lock landing shaft","The flood has left the old supper rig on the same handles."],
 ["Boot sling","One end passes under the stagehand’s boot. The other lies open beside his ankle."],
 ["Lock shelter","Two stockings hang under the roof. The carter has put a dry board under the stone."],
 ["Floured cloth parcel","The knot in Mara’s apron holds the bread she rolled. The whole cloth opens over the hearth pot."],
 ["Stagehand’s boot","A broad canvas loop is stitched above the boot. It stays with his foot when the two bearers lift."],
 ["Supper trestle","Empty bowls line the low trestle. A serving ladle fits the ring at its open end."],
];
export const isSupper=k=>k>=1200&&k<1200+WORDS.length;
export const supperWords=k=>WORDS[k-1200];
export function queueReading(f){
  if(f(13))return "They have folded up the end of the trestle. Giacomo's chipped bowl stands on the far side.";
  if(!f(1))return "Ada’s two cans come up empty. A jug and a strip of stale bread still stand together at the breadline.";
  if(f(5)!==3)return "Giacomo puts a hand over the empty can. “We eat a mouthful first. Back by the grease window.”";
  if(!f(9))return "Two ways up the stone. The carter pats the axle. Ada puts her shoulder through the loop of the beech pole.";
  return "The meal is still on the ramp. Ada holds the handle while Giacomo looks back at the two cans on the charity table.";
}
const RESPONSES=[
 "", "Milk darkens the crust where Mara presses it. The linen comes away damp.",
 "The dry crust breaks under the pin. Loose crumbs run ahead of the wood.",
 "Milk stands outside the bread. The loose tail of linen is drinking from the puddle.",
 "A fat fold holds the mark of Mara’s thumb. She ties the batch into her apron. The round hollow stays in the flour.",
 "The long fold curls back like an ear. Mara ties the batch into her apron. Its curved print stays on the board.",
 "The skimmer touches the copper bottom. Plain broth slips through the holes.",
 "The spoon scrapes bare iron. The dumplings sit low in the broth. The draught door warms their undersides.",
 "A boil throws the spoon against the rim. The carter takes one step back. “I like to keep my eyebrows.”",
 "A dumpling rolls onto the skimmer. Broth runs out of the little holes. Two people are holding bowls.",
 "Giacomo turns an empty palm up. A damp circle of broth would look well there.",
 "The one who has already tasted turns the bowl toward the other hand.",
 "Ada catches the chip against her lip. “There. You dropped this.” Giacomo looks into it, as if a bowl could remember.",
 "Giacomo bites on his left. “That’s my good tooth.” Ada turns the blue bowl round for him.",
 "Giacomo takes his bite from the unbroken side. “You had the bowl when I married you,” he says. Ada puts the first hot can on the return.",
 "Ada takes the last bite while he is still chewing. “My wedding bowl had flowers.” Giacomo finds a tiny blue petal inside the chip.",
 "The broth settles. The heavy jar is tugging even where its shoulder is dry. Both quantities travel to the stone rise.",
 "Two ends of the beech beam show wear. One is squared for the axle. Two broad slings hang on the other rack.",
 "Ada stops as the eye tugs one shoulder up. The mark for a balanced load lies towards the heavier jar.",
 "Giacomo catches the back of the cart. The jar has lifted the copper side off its hub. The dividing lip is back at the charity table.",
 "Broth wets the high lip and returns through the catch trough. Giacomo sets the handles down. The deep can takes a lid on the low cart.",
 "The wood takes their hands. Both pairs of shoes settle before they pull again.",
 "Giacomo puts his knee against the high stone. Ada reaches for the serving spoon to set the meal down.",
 "The squared end beds on the axle. “You steer,” says Ada. “I know what he does to a bowl on a corner.”",
 "Ada puts her shoulder into the front sling. Giacomo takes the rear one. Neither of them has to let go to make the eye slide.",
 "",
 "The cart settles against the sill. Ada tips the first helping into the blue bowl. Giacomo turns its chip against the wall.",
 "They lower the pole together. For once Giacomo is tall enough to serve Ada standing up. She gives him the chipped bowl again.",
 "Ada rubs her lip with the back of her wrist. There is still a little flour on it.",
 "Giacomo turns the bowl around and around. His thumb finds the chip before he looks at it.",
 "", "The wet boot hangs loose. The two ends of its sling meet at the ankle.",
 "The broad strap takes the boot without pressing on the swollen toes. Ada keeps both frayed laces in her apron.",
 "The little cart reaches cover. Giacomo holds its wheel while Ada takes the copper lid off. Dry embers light the lamp under two small wet stockings.",
 "They set the stagehand down under cover. His one wet boot knocked Giacomo on the knee at every step. Ada puts his laces into his hand.",
 "The two of them take the weight again. The lock water moves below their shoes.",
 "Ada frees the knot with her teeth. Dumplings slip into the dark broth one after another. Giacomo takes two bowls down from the rack.",
 "A little flour sifts out. The bread goes back into Mara’s apron until she opens the cloth over the pot.",
 "The short pass gathers the damp bread into a ridge. Its loose edge still comes up when Mara lifts the pin.",
 "The pin scuffs the flour. The folds stay tied in the blue cloth at Mara’s waist.",
];
function pinLine(f,placed){
  if(placed)return RESPONSES[f(40)]||"Mara lets the roller rest in its worn track.";
  if(f(16))return "The flour holds the print of the fold that went into the copper.";
  if(f(1))return "The pin has come to rest over a flour print. The batch it left there hangs in Mara’s blue cloth.";
  if(f(0)<.46)return "The heel of bread rattles against the barrel when Mara takes the loose handle.";
  if(f(0)>.73)return "A bead of milk runs ahead of the barrel. The bread sags into the wake.";
  return "The bread gives against the barrel and holds a crease under Mara’s thumb.";
}
function bundleLine(f,placed){
  if(!placed)return "Mara can feel a fold of bread through the blue cloth. Its knot comes loose against her thumbnail.";
  if(f(40)!==36)return RESPONSES[37];
  return f(1)===2?"Mara opens the cloth over the copper. A long curled fold slips below the broth. Giacomo holds his bowl with both hands.":
    "Mara opens the cloth over the copper. The fat thumb-marked fold sinks. Ada holds the chipped bowl ready.";
}
function emptyPot(f){
  if(f(16))return "";
  return f(1)?"The pot still holds plain broth. The blue cloth hangs at Mara’s waist.":
    "Only broth stands in the pot. The supper board at Breadline still has the old crust.";
}
function fire(f){
    if(f(2)>.85)return "The hanging ladle kicks against the rim. Bubbles strike the copper hard enough to lift a corner of the cloth.";
    return f(2)<.30?"The draught is nearly shut. The floor of the copper stays dark.":"Small bubbles catch in the skimmer’s holes. The dumplings begin to rise.";
}
function serviceLine(f,k){
  if(k===1217 && f(13))return RESPONSES[25+f(13)];
  if(k===1220 && f(14)>=1)return RESPONSES[32+f(13)];
  return "";
}
const benchReadings=new Map([[1202,pinLine],[1205,emptyPot],[1221,bundleLine],[1223,queueReading],[1203,fire]]);
export function supperLine(w,k,placed=false){
  const f=w.supper_read;
  const words=supperWords(k)?.[1]??"";
  const work=benchReadings.get(k)?.(f,placed);
  if(work)return work;
  const service=serviceLine(f,k);
  if(service)return service;
  if(k===1208 && !f(5))return "The two cans ring hollow. There has been nothing to taste at the grease window.";
  if(!placed && [1210,1211,1213,1214,1215].includes(k))return words;
  return RESPONSES[f(40)] || words;
}
