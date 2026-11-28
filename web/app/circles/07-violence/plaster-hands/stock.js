import { propPicture } from "../../../scenery/plates/prop-picture.js";

const files=new WeakMap(),size=96;
function canvas(w,h){
  const c=document.createElement("canvas");c.width=w;c.height=h;return c;
}
function rowSpans(alpha,y){
  const spans=[];
  for(let x=0;x<size;x++){
    if(alpha[4*(y*size+x)+3]<48)continue;
    const first=x;
    while(x+1<size && alpha[4*(y*size+x+1)+3]>=48)x++;
    spans.push([first,x+1]);
  }
  return spans;
}
function profile(image,i){
  const c=canvas(size,size).getContext("2d",{willReadFrequently:true});
  c.drawImage(image,i*256,0,256,256,0,0,size,size);
  const rgba=c.getImageData(0,0,size,size).data;
  return Array.from({length:size},(_,y)=>rowSpans(rgba,y));
}
function develop(image){
  const c=canvas(image.width,image.height).getContext("2d");c.drawImage(image,0,0);
  c.globalCompositeOperation="source-in";c.fillStyle="#3c322e";c.fillRect(0,0,image.width,image.height);
  return {image,shade:c.canvas,profiles:[0,1,2].map(i=>profile(image,i))};
}
export function castStock(){
  if(typeof Image!=="function" || typeof document==="undefined")return null;
  const image=propPicture("the-three-plaster-hands");
  if(!image)return null;
  if(!files.has(image))files.set(image,develop(image));
  return files.get(image);
}
export function alphaDistance(rows,point){
  const [x,y]=point.map(n=>n*size/256);
  let least=Infinity;
  for(let j=0;j<rows.length;j++){
    const dy=Math.max(j-y,y-j-1,0);
    if(dy>=least)continue;
    for(const [left,right] of rows[j]){
      least=Math.min(least,Math.hypot(dy,Math.max(left-x,x-right,0)));
      if(least===0)return 0;
    }
  }
  return least*256/size;
}
