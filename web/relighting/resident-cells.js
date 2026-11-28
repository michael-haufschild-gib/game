// The 34 photographed head/coat crops precede the wardrobe shared by the cast.
export const residentRoles=["ada","neri","girl","lucia","carter","usher","printer","clerk","lover","tenor","bina","bice",
  "silvio","nella","orso","ottavia","leone"];
export const workingPieces=["upper","lower","palm","thigh","stocking","shoe"];
export const cellSize=64,padding=2,columns=8;
const indices=new Map();
for(const [i,name] of residentRoles.entries())indices.set(name,{head:2*i,coat:2*i+1});
for(let dye=0;dye<4;dye++){
  indices.set(dye,Object.fromEntries(workingPieces.map((k,i)=>[k,2*residentRoles.length+6*dye+i])));
}
export function cellNumber(subject,part){return indices.get(subject)?.[part];}
