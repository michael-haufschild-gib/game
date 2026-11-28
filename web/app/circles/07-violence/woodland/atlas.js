import { imageStock } from "../../../scenery/plates/image-stock.js";
import { houseURL } from "../../../boot/paths.js";
const stock=imageStock(async name=>{
  const im=new Image();im.src=houseURL("assets/props/"+name+".webp");await im.decode();return im;
});
// Registration against the six isolated pieces of the 560-unit source grid.
// The last number pins the base of each crown, which is offset in the willow.
const stumps=[[16,27,148,251,.51],[192,4,174,274,.52],[390,14,153,264,.49]];
const crowns=[[0,329,178,212,.29],[177,303,196,237,.45],[374,329,185,212,.47]];
export function woodlandPlate(name="woodland-flats"){
  const image=stock.get(name);
  if(!image)stock.request(name);
  return image;
}
function stump(ctx,im,k,height){
  const [x,y,w,h,pin]=stumps[k],ratio=im.naturalWidth/560,width=height*w/h;
  ctx.drawImage(im,x*ratio,y*ratio,w*ratio,h*ratio,-width*pin,-height,width,height);
}
function layers(ctx,im,k,height,bend){
  const [x,y,w,h,pin]=crowns[k],ratio=im.naturalWidth/560,width=height*w/h;
  // Butt-joined strips share the same moving cut, so the distal branches
  // continue to flex after the joint carrying the large bough has stopped.
  for(let i=0;i<4;i++){
    const f=i/4,g=(i+1)/4,lower=-f*height,upper=-g*height;
    const lo=bend*f*f,hi=bend*g*g,shear=(hi-lo)/(upper-lower);
    ctx.save();ctx.transform(1,0,shear,1,lo-shear*lower,0);
    ctx.drawImage(im,x*ratio,(y+h*(1-g))*ratio,w*ratio,h*(g-f)*ratio,
      -width*pin,upper,width,lower-upper+.30);
    ctx.restore();
  }
}
export function standTree(ctx,image,k,[anchor,height],angle,velocity){
  const base=height*.57,canopy=height*.65;
  ctx.save();ctx.translate(anchor,412);
  stump(ctx,image,k,base);
  ctx.translate([1,3,2][k],-base*.93);ctx.rotate(angle*(k===1?1.4:1.8));
  layers(ctx,image,k,canopy,-Math.max(-1.55,Math.min(1.55,velocity))*[14,5.5,19][k]);ctx.restore();
}
