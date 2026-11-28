import { houseURL } from "../../boot/paths.js";
import { imageStock } from "../../scenery/plates/image-stock.js";
import { polygonDistance } from "../../scenery/kit/shape-distance.js";

// Outer edges measured on the alpha of the cropped photographs. These stay
// available to a hand during a cold load, before an Image can be decoded.
const slices={
  pin:[[0,50,52],[4,24,81],[9,27,76],[15,35,68],[19,11,89],[24,3,97],[75,3,97],[80,11,87],[84,32,70],[92,24,77],[97,25,77],[100,48,54]],
  parcel:[[0,32,36],[4,26,85],[9,14,91],[19,6,95],[34,2,98],[44,2,98],[54,12,97],[62,24,91],
    [65,19,78],[69,18,58],[75,29,76],[83,44,94],[91,53,95],[99,70,98],[100,93,99]],
  board:[[0,65,80],[4,13,99],[9,4,97],[44,1,96],[91,3,93],[97,26,93],[100,62,87]],
  crust:[[0,82,88],[4,55,91],[14,18,94],[34,8,99],[48,2,97],[75,11,92],[88,19,74],[100,39,43]],
  fat:[[0,63,70],[4,41,80],[14,20,86],[34,7,99],[54,1,97],[69,1,96],[83,13,83],[97,43,70],[100,52,58]],
  ear:[[0,58,69],[4,43,55],[10,39,49],[19,43,70],[34,52,94],[44,40,96],[62,10,97],[70,1,99],
    [83,4,91],[91,18,87],[99,39,58]],
};
const outlines=Object.fromEntries(Object.entries(slices).map(([k,a])=>[k,[
  ...a.map(([x,y])=>[x/100,y/100]),...a.slice().reverse().map(([x,,y])=>[x/100,y/100]),
]]));
const dyes={pin:"#977046",board:"#9e8d72",crust:"#8c6949",fat:"#d0ba95",ear:"#d4c19f",parcel:"#697980"};
const stock=imageStock(async key=>{
  const image=new Image();image.src=houseURL("app/arcs/supper/kneading-art/"+key+".webp");
  await image.decode();return image;
});
export const loadKneading=()=>Promise.all(Object.keys(slices).map(k=>stock.request(k)));
export const rollerFit=(x,y)=>[x-30,y-4.45,60,8.9];
export const parcelFit=(x,y)=>[x-20.8,y-4.9,32,13.7];
export function potTilt(parcel,pot){
  return pot && parcel.state===1?-.28*Math.max(0,1-Math.hypot(parcel.x-pot.x,parcel.y-pot.y)/22):0;
}

export function edge(c,key,box){
  const [x,y,w,h]=box,points=outlines[key];c.beginPath();
  c.moveTo(x+w*points[0][0],y+h*points[0][1]);
  for(const [u,v] of points.slice(1))c.lineTo(x+w*u,y+h*v);
  c.closePath();
}
export function stockPiece(c,key,box){
  const image=stock.get(key);
  if(image){c.drawImage(image,...box);return;}
  if(typeof Image!=="undefined")stock.request(key);
  edge(c,key,box);c.fillStyle=dyes[key];c.fill();
}
export function feltEdge(key,box,q){
  const [x,y,w,h]=box;
  return polygonDistance(...q,outlines[key].map(([u,v])=>[x+u*w,y+v*h]));
}
