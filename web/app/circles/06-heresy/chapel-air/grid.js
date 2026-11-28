// Cell centres in the smoked-glass cabinet, in bay coordinates.
export const columns=18,rows=10,left=315,top=211,dx=24,dy=20;
export const wick=[331,319],receiverX=655;
const charX=622,hoodLength=42,halfLip=3.4,flare=.005585;
const virtualTip=hoodLength-halfLip/flare;
const views=new WeakMap();

export function readChapelAir(w){
  if(!w.chapel_air)return undefined;
  const ptr=w.chapel_air(),memory=w.memory.buffer,prior=views.get(w);
  if(!ptr)return undefined;
  if(prior?.field.buffer===memory && prior.field.byteOffset===ptr)return prior;
  const count=columns*rows;
  const field=new Float32Array(memory,ptr,count);
  const transmission=new Float32Array(memory,ptr+count*4,columns);
  const pane={field,transmission};
  views.set(w,pane);return pane;
}

export function chapelDensity(field,x,y){
  const u=(x-left)/dx,v=(y-top)/dy;
  if(!field || u<=-1 || v<=-1 || u>=columns || v>=rows)return 0;
  const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
  const cell=(c,r)=>c<0 || r<0 || c>=columns || r>=rows?0:field[r*columns+c];
  return (1-b)*((1-a)*cell(i,j)+a*cell(i+1,j))+b*((1-a)*cell(i,j+1)+a*cell(i+1,j+1));
}

export function beamTransmission(t,x){
  if(!t || x<=wick[0])return 1;
  if(x>=receiverX)return t[columns-1];
  const i=Math.floor((x-left)/dx);
  const start=Math.max(wick[0],left+i*dx),end=Math.min(receiverX,left+(i+1)*dx);
  return t[i]+(t[i+1]-t[i])*(x-start)/(end-start);
}

export function shaftExposure(shaft,x,y){
  if(x<0)return 0;
  const {center,half,gain}=sectionAt(shaft,x);
  const v=Math.max(0,Math.min(1,(1.2-Math.abs(y-center)/half)/.42));
  return gain*v*v*(3-2*v)*beamTransmission(shaft.transmission,wick[0]+x);
}

export function sectionAt(shaft,dist){
  const beyond=dist-(charX-wick[0]);
  const sec=Math.hypot(1,shaft.slope);
  if(beyond<=0)return {center:dist*shaft.slope,half:sec*(halfLip+Math.max(0,dist*sec-hoodLength)*flare),gain:1};
  if(!shaft.overlap)return {center:0,half:1,gain:0};
  const vx=virtualTip/sec,vy=vx*shaft.slope;
  const center=vy+(dist-vx)*(shaft.spot-wick[1]-vy)/(receiverX-wick[0]-vx);
  return {center,half:2.4+beyond*flare,gain:shaft.overlap};
}
