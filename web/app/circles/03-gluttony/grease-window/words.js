const stock=[
  ["Folded-corner serving paper","A triangular corner turns back on the leaf. Its long edge wanders."],
  ["Punched serving paper","A round cord hole shows through the darker paper."],
  ["Stitched-corner serving paper","Two short stitches hold the bottom corner together."],
  ["Glass turner","A brass link runs from the green glass to the dark strips behind the two springs."],
  ["Sliding side lamp","Its hood faces the paper. The carriage rides on an upright rail."],
  ["Drying clamp","Its long brass lip faces the two sheets."],
  ["Left paper spring","The left brass spring lies in front of the glass."],
  ["Right paper spring","The right brass spring lies in front of the glass."],
  ["Rear footlight","Its open hood faces the back of the glass."],
];
export function windowWords(p){return stock[p.id];}

function cut(w){
  if(!w.save(2))return "";
  return w.meter(5)>.78?"Two cuts close together, one apart. Each casts a little shadow towards Mara’s thumb.":
    "Mara feels three ridges high on the stitched leaf. From here she can hardly see them.";
}
function watermarks(a,b,c){
  if(a===1 && c===2)return "One pale ladle, bowl and handle. A greasy palm crosses the tear as though the paper were still whole.";
  if(a===2 && c===1)return "The bowl opens outwards. So does the handle. There is a stripe of daylight between the two trimmed edges.";
  if(b && (a||c))return "A little wire coil closes on itself. The other leaf ends in half a ladle and a dry tongue of torn paper.";
  if(b)return "Light through the punched paper brings up a closed coil. The middle is dry.";
  return a?"Half a ladle bowl and part of a greasy palm show through the folded sheet. Both stop at the tear.":
    "A long handle ends at a tear. A line from somebody’s palm breaks off beside it.";
}
function light(w){
  const positions=[0,1,2].map(i=>w.save(i));
  if(!positions.some(Boolean))return "The springs throw two small shadows on the empty glass.";
  if(w.meter(4)<.35)return "Under the springs the paper looks almost solid. The black strips lie broad across its back.";
  return watermarks(...positions);
}
function account(w){
  if(w.meter(3))return "The drying clamp holds the same greasy hand across both leaves. Ada kept the second helping on the kitchen’s account.";
  if(!w.meter(7))return light(w);
  if(w.meter(4)<=.72)return "The torn edges nest. Through the dark slats Mara cannot yet follow the mark inside the fibre.";
  if(w.meter(5)<=.78)return "The mould’s little ladle is whole. The three ridges above it still have almost no shadow.";
  return "The cook’s palm runs across the join. High on the stitched half is the miller’s cut, two together and one apart.";
}
const touch=[
  "The fold is soft from a thumb. Three long teeth on the torn edge brush the side of Mara’s finger.",
  "The round hole once held a cord. The long edge went under a knife.",
  "The mended corner is firm. Across the tear the paper has worn smooth from a hand.",
];
export function windowContact(w,p){
  if(!stock[p.id])return "";
  if(p.id<3)return w.save(p.id)?light(w):touch[p.id];
  if(p.id===3 || p.id===8)return light(w);
  if(p.id===4)return cut(w)||"The flame runs beside the face of the glass. Mara can slide it down to the paper.";
  if(p.id===5)return account(w);
  const which=p.id-5;
  return [0,1,2].some(i=>w.save(i)===which)?account(w):"The spring lifts under Mara’s nail and settles flat against the glass.";
}
function refused(w,id,aim){
  if(!aim)return false;
  const ds=[6,7].map(i=>Math.hypot(w.prop(i,1)-aim.x,w.prop(i,2)-aim.y));
  const k=ds[0]<=ds[1]?0:1;
  return ds[k]<=26 && w.save(id)!==k+1 && [0,1,2].some(i=>i!==id&&w.save(i)===k+1);
}
export function windowPlacement(scene,w,id,aim){
  if(scene!==17 || id>4)return "";
  if(id===3)return light(w);
  if(id===4)return cut(w)||light(w);
  if(refused(w,id,aim))return "There is already a leaf under that spring. This one comes back with Mara’s fingers.";
  if(w.save(id))return account(w);
  return "The paper sways on its old drying hook. The brass springs can be opened again.";
}
