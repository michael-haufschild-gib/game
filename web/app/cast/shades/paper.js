import { houseURL } from "../../boot/paths.js";
import { imageStock } from "../../scenery/plates/image-stock.js";

const book=imageStock(async key=>{
  const sheet=new Image();
  sheet.src=houseURL("assets/shades/"+key+".webp");
  await sheet.decode();
  return sheet;
});

export function castSheet(name){
  const image=book.get(name);
  if(!image)loadShade(name);
  return image;
}
export function loadShade(name){return book.request(name);}

export function cut(ctx,image,reference,rect,destination){
  const scale=image.width/reference;
  ctx.drawImage(image,rect[0]*scale,rect[1]*scale,rect[2]*scale,rect[3]*scale,...destination);
}

// Spans share a boundary. Each transfer of weight can turn the head, bend
// the waist and shorten the knee while the cutout's boot stays on the sill.
export function foldFigure(ctx,image,reference,rect,[width,height],ribs){
  const [sx,sy,sw,sh]=rect,scale=image.width/reference;
  for(let i=1;i<ribs.length;i++){
    const [a,x0,y0]=ribs[i-1],[b,x1,y1]=ribs[i];
    const sourceTop=a*sh,sourceHeight=(b-a)*sh;
    const top=(a-1)*height+y0,bottom=(b-1)*height+y1;
    const rise=bottom-top;
    ctx.save();
    ctx.transform(1,0,(x1-x0)/rise,1,x0,top);
    ctx.drawImage(image,sx*scale,(sy+sourceTop)*scale,sw*scale,sourceHeight*scale,
      -width/2,0,width,rise+.10);
    ctx.restore();
  }
}

export function envelope(time,edges) {
  if(time<=edges[0][0])return edges[0][1];
  for(let i=1;i<edges.length;i++){
    const [t,v]=edges[i],[last,from]=edges[i-1];
    if(time>t)continue;
    const u=(time-last)/(t-last);
    return from+(v-from)*u*u*(3-2*u);
  }
  return edges.at(-1)[1];
}
