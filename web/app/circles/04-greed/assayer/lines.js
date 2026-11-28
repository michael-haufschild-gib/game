export function assayPlacement(scene,wasm,id){
  if(scene!==22 || (id!==0 && id!==1) || wasm.prop(4+id,4)!==2)return "";
  return id===0
    ? "Lisetta holds up two fingers in the little blue loop. “I made a hollow one for the apprentices. Gave them time to grow wrists.”"
    : "The other fork goes down. Lisetta gives line with her whole hand. “When you could handle the iron, I let you work the flies with me.”";
}
