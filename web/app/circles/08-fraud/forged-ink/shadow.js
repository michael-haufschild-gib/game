import { aboveBasin } from "../../../scenery/practicals/over-water.js";
import { fluxAt } from "../../../lighting/projection.js";
import { coverPoint,masterPoint } from "./geometry.js";

// Distances normal to the sloping board are inferred from the visible
// elevation of each fibre. A broad window integrates both jambs. The close
// point lamp uses its registered wick and can throw the edge the other way.
function projection(sheet,project,u,v,lamp){
  const [x,y]=project(sheet,u,v);
  const seated=380-24*(1-v)-1.1*Math.sin(Math.PI*u);
  const lift=Math.max(0,seated-y);
  const [lx,ly]=lamp,altitude=seated-ly;
  if(altitude<=0)return [x,seated];
  // A wick lower than the raised tip has no finite intersection with this
  // row of the board. Carry that ray beyond its edge before clipping.
  const t=lift/Math.max(.01,altitude-lift);
  return [x+Math.max(-130,Math.min(130,(x-lx)*t)),seated];
}
function shade(ctx,sheet,project,lamp,alpha){
  ctx.save();ctx.beginPath();ctx.rect(610,lamp[1],78,Math.max(0,388-lamp[1]));ctx.clip();
  ctx.beginPath();
  for(let i=0;i<=12;i++)ctx.lineTo(...projection(sheet,project,i/12,0,lamp));
  for(let i=12;i>=0;i--)ctx.lineTo(...projection(sheet,project,i/12,1,lamp));
  ctx.closePath();ctx.fillStyle="rgba(41,31,28,"+alpha+")";ctx.fill();ctx.restore();
}
function shadows(ctx,sources,sheet,project){
  for(const source of sources){
    const {lamp,shape}=source;
    const flux=fluxAt(650,374,lamp,shape);
    if(flux<.012 || lamp[1]>=380)continue;
    const alpha=Math.min(.67,flux/(.24+flux)*.65),wide=shape?.[0]??0;
    if(wide<2){shade(ctx,sheet,project,lamp,alpha);continue;}
    for(const offset of [-.64,0,.64])shade(ctx,sheet,project,[lamp[0]+wide*offset,lamp[1]],1-(1-alpha)**(1/3));
  }
}
export function boardShadow(ctx,state,sheet,board,ground){
  if(sheet.peel<.002 && sheet.tent<.002)return;
  const project=ground?masterPoint:coverPoint;
  ctx.save();ctx.clip(board);
  shadows(ctx,aboveBasin(state),sheet,project);
  ctx.restore();
}
