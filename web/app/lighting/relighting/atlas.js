import { houseURL } from "../../boot/paths.js";

const keys=["head","coat","upper","hand","thigh","shin","shoe","tail","purse"];
const labels=[...keys.map(k=>"mara/"+k),...keys.map(k=>"silvio/"+k),
  ...["bare","cap","wrist","other-wrist"].map(k=>"silvio/"+k)];
const cells=new Map(labels.map((name,i)=>[name,[i%6*64+2,Math.floor(i/6)*64+2,60,60]]));
let pending,atlas;

export function warmCostume(){
  if(!pending){
    const image=new Image();
    image.src=houseURL("app/lighting/relighting/costume.png");
    pending=image.decode().then(()=>{atlas=image;return true;}).catch(()=>{pending=null;return false;});
  }
  return pending;
}
export function costumeTile(role,key){
  const crop=cells.get(role+"/"+key);
  return atlas && crop?{crop,image:atlas}:null;
}
