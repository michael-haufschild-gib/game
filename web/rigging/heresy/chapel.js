import { registerReadingLamp } from "../../chapel-air/lamp.js";
import { exposePaper } from "../../chapel-air/paper.js";
import { chapelTable } from "../../chapel-stock/table.js";

export function chapel(ctx,s){
  chapelTable(ctx,s,exposePaper);
  registerReadingLamp(ctx,s);
}
