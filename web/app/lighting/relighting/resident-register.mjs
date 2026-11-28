// Offline registration for the resident relief bake. These are the same
// source rectangles used at runtime for each coloured piece.
import { actors } from "../../cast/company/resident-paper.js";
import { sleevePieces } from "../../cast/company/working-sleeves.js";
import { shoePieces } from "../../cast/company/working-shoes.js";
import { cellNumber,cellSize,padding,columns,residentRoles,workingPieces } from "./resident-cells.js";

if(residentRoles.length!==Object.keys(actors).length)throw Error("An actor has no registered surface");
const tiles=[];
function tile(subject,piece,sheet,box,sourceWidth){
  tiles.push({subject,piece,cell:cellNumber(subject,piece),sheet,box:box.slice(0,4),sourceWidth});
}
for(const name of residentRoles){
  const [sheet,head,coat]=actors[name];
  tile(name,"head",sheet+"-cutouts",head);tile(name,"coat",sheet+"-cutouts",coat);
}
for(let dye=0;dye<4;dye++){
  for(const [index,key] of workingPieces.entries()){
    const arm=index<3,box=(arm?sleevePieces:shoePieces)[dye][index%3];
    tile(dye,key,arm?"working-sleeves":"working-shoes",box,1536);
  }
}
console.log(JSON.stringify({cellSize,padding,columns,tiles}));
