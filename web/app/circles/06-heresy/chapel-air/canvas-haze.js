import { columns,rows,left,top,dx,dy } from "./grid.js";
import { drawHighSlit,drawReadingLight } from "./canvas-light.js";
import { fluxAt } from "../../../lighting/projection.js";

function canvas(width,height){
  const image=document.createElement("canvas");image.width=width;image.height=height;
  return image.getContext("2d");
}
function colour(x,y,lights){
  let r=.258,g=.236,b=.207;
  for(const src of lights){
    if(src.shape?.shaft)continue;
    const e=fluxAt(x,y,src.lamp,src.shape),f=src.flame;
    r+=(.39+.26*f)*e;g+=(.43+.04*f)*e;b+=(.49-.22*f)*e;
  }
  return [r*255,g*255,b*255];
}
function develop(veil,ink,field,offset,sources){
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const k=(1+i+(1+j)*(columns+2))*4;
    const rgb=colour(offset+left+i*dx,top+j*dy,sources);
    ink.data.set([...rgb,255*(-Math.expm1(-.73*field[i+j*columns]))],k);
  }
  veil.putImageData(ink,0,0);
}
function shadow(c,plane,source){
  const [x,y]=source.lamp,z=.19;
  c.save();c.globalCompositeOperation="destination-out";c.globalAlpha=.84;
  c.translate(-x*z/(1-z),-y*z/(1-z));c.scale(1/(1-z),1/(1-z));
  c.drawImage(plane,0,0,960,540);c.restore();
}

// The atmospheric pass goes on the room side of Mara's body. The front
// water subsequently receives both the changed air and the actors.
export function chapelAtmosphere(){
  let sheets;
  return (wall,plane,state,base,sources)=>{
    const room=(state.locations??[state]).find(r=>r.chapelAir);
    if(!room)return;
    sheets??={veil:canvas(columns+2,rows+2),shaft:canvas(480,270)};
    const {veil,shaft}=sheets,ink=sheets.ink??=veil.createImageData(columns+2,rows+2);
    const offset=room.origin-base,hood=sources.find(s=>s.shape?.shaft),high=sources.find(s=>s.chapelWindow);
    develop(veil,ink,room.chapelAir.field,offset,sources);
    const rect=[offset+left-1.5*dx,top-1.5*dy,(columns+2)*dx,(rows+2)*dy];
    wall.drawImage(veil.canvas,...rect);
    if(high){
      shaft.setTransform(.5,0,0,.5,0,0);shaft.clearRect(0,0,960,540);
      drawHighSlit(shaft,high);shadow(shaft,plane,high);
      wall.drawImage(shaft.canvas,0,0,960,540);
    }
    if(!hood)return;
    shaft.setTransform(.5,0,0,.5,0,0);shaft.clearRect(0,0,960,540);
    drawReadingLight(shaft,hood);
    shaft.save();shaft.globalCompositeOperation="destination-in";shaft.drawImage(veil.canvas,...rect);shaft.restore();
    shadow(shaft,plane,hood);
    wall.drawImage(shaft.canvas,0,0,960,540);
  };
}
