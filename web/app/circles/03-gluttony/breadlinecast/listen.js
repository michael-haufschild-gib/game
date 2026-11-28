import { rawToWorldY } from "../../../scenery/plates/registration.js";
import { HatchListener } from "./listener.js";
import { servingAge } from "./supper.js";

const worldY=y=>rawToWorldY(15,419,y);
const women=[
  {role:"tecla",x:421.4,direction:1,label:"Listen to Tecla at the two tins",
    edge:[[416,236],[426,236],[430,247],[427,253],[428,266],[431,270],[430,276],
      [409,276],[408,270],[414,269],[414,253],[413,247]]},
  {role:"livia",x:454.3,direction:-1,label:"Listen to Livia beside her wrapped loaf",
    edge:[[449,237],[459,236],[462,249],[459,254],[462,265],[466,268],[466,276],
      [449,276],[448,270],[447,253],[446,246]]},
];
const words={
  tecla:["The dented one’s mine. We used to set four places. I still bring the deep tin.",
    "There. The bread can stay in the deep one. I know which bowl is mine by the dent."],
  livia:["I used to wrap a second heel for the walk home from the washhouse. Feel how thin the cloth is there.",
    "I kept the hard end for my walk. I gave her the soft corner. It’s hers to leave there if she wants."],
};
const marks=women.map(({role,x,direction,label,edge})=>({
  role,x,y:worldY(246),direction,label,id:"bread-wicket."+role,quiet:true,
  outline:{x:0,y:0,points:edge.map(([u,v])=>[u,worldY(v)])},
  observation:words[role][0],
}));

export function dressBreadWicket(j,scene,stage){
  if(scene!==15)return stage;
  stage.hasResidents=true;
  stage.marks=[...stage.marks,...marks.map(m=>({...m,focused:j.input.focus===m.id}))];
  stage.breadListening=j.drama.exchange?.scene===15?j.drama.exchange.performance?.():undefined;
  return stage;
}
function answer(j,role){
  const field=n=>j.rooms.retainedMeter(15,n);
  const age=servingAge(field(12),field(42),field(43));
  // Livia's corner is in the other palm before Tecla has lowered it into the tin.
  const served=age>=(role==="tecla"?5.1:3.45);
  const name=role==="tecla"?"Tecla":"Livia";
  return {served,line:name+" says, “"+words[role][Number(served)]+"”"};
}
export function listenAtWicket(j,scene,mark){
  if(scene!==15 || !marks.some(m=>m.id===mark.id))return null;
  return new HatchListener(j,mark,()=>answer(j,mark.role));
}
