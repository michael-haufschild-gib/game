import { expose } from "../scenery/practicals/gel.js";

// Project the actual alpha of the cast towards the receiving wall. This
// staging light owns its shadow; the other practicals can fill it in.
const planeDepth=.19;
function cast(c,plane,lamp,dx=0,dy=0){
  const magnification=1/(1-planeDepth);
  c.save();c.translate(-(planeDepth*lamp[0]+dx)*magnification,-(planeDepth*lamp[1]+dy)*magnification);
  c.scale(magnification,magnification);
  c.drawImage(plane,0,0,960,540);c.restore();
}
function mask(c,shade,plane,source){
  const [width,height]=source.shape??[0,0];
  c.globalCompositeOperation="destination-out";
  if(Math.max(width,height)<=4){c.globalAlpha=.86;cast(c,plane,source.lamp);return;}
  shade.resetTransform();shade.clearRect(0,0,480,270);shade.scale(.5,.5);
  shade.globalCompositeOperation="lighter";
  shade.globalAlpha=.86*.40;cast(shade,plane,source.lamp);
  shade.globalAlpha=.86*.15;
  const dx=.85+width*planeDepth,dy=.85+height*planeDepth;
  cast(shade,plane,source.lamp,-dx);cast(shade,plane,source.lamp,dx);
  cast(shade,plane,source.lamp,0,-dy);cast(shade,plane,source.lamp,0,dy);
  c.drawImage(shade.canvas,0,0,960,540);
}
export function backlight(){
  const card=document.createElement("canvas");
  card.width=480;card.height=270;
  const c=card.getContext("2d");
  const shade=card.cloneNode().getContext("2d");
  return (wall,plane,sources)=>{
    wall.save();wall.globalCompositeOperation="soft-light";
    for(const source of sources){
      c.resetTransform();c.globalAlpha=1;c.globalCompositeOperation="source-over";
      c.clearRect(0,0,480,270);c.scale(.5,.5);
      expose(c,source);mask(c,shade,plane,source);
      wall.globalAlpha=Math.min(.95,source.lamp[3]*.53);
      wall.drawImage(card,0,0,960,540);
    }
    wall.restore();
  };
}
