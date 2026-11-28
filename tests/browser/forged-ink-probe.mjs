const original="#44362c",office="#5d4c50",edge="#e6d4b3";
const witness="#19ff67",flourish="#f820ec";
function sample(canvas,m) {
  const a=m.transformPoint({x:577,y:326}),b=m.transformPoint({x:685,y:389});
  const left=Math.floor(a.x),top=Math.floor(a.y),w=Math.ceil(b.x)-left,h=Math.ceil(b.y)-top;
  const copy=document.createElement("canvas");copy.width=w;copy.height=h;
  const c=copy.getContext("2d",{willReadFrequently:true});
  c.drawImage(canvas,left,top,w,h,0,0,w,h);
  const data=c.getImageData(0,0,w,h).data;
  const counts=[0,0,0],city=[0,0,0];
  for(let i=0;i<data.length;i+=4){
    const j=i/4,x=(left+j%w+.5-m.e)/m.a,y=(top+Math.floor(j/w)+.5-m.f)/m.d;
    if(data[i+3]<160)continue;
    if(data[i+1]-data[i]>80 && data[i+1]-data[i+2]>48)counts[x<642?0:x<658?1:2]++;
    if(data[i]-data[i+1]>84 && data[i+2]-data[i+1]>77){city[0]++;city[1]+=x;city[2]+=y;}
  }
  const area=Math.abs(m.a*m.d);
  return {marks:counts.map(n=>n/area),office:city[0]/area,cx:city[1]/city[0],cy:city[2]/city[0]};
}
function penStroke(stroke,run){
  return function(...args){
    const colour=this.strokeStyle;
    if(colour===original)this.strokeStyle=witness;
    if(colour===office)this.strokeStyle=flourish;
    try{stroke.apply(this,args);}finally{this.strokeStyle=colour;}
    if(colour!==edge)return;
    run.matrix=this.getTransform();run.plane=this.canvas;
    run.atDesk=sample(this.canvas,run.matrix);run.palms=[];
  };
}
function hands(draw,run){
  let scratch=null,pins=[];
  return function(img,...args){
    const [sx,sy,sw,sh,x,y,w,h]=args;
    if(sx===1462 && sy===10 && img.currentSrc?.endsWith("/mara-joints.webp")){
      if(scratch!==this.canvas){scratch=this.canvas;pins=[];}
      pins.push(this.getTransform().transformPoint({x:x+w*(1582-sx)/sw,y:y+h*(409-sy)/sh}));
    }
    if(img===scratch && this.canvas===run.plane){
      const inv=run.matrix.inverse();
      run.palms=pins.map(p=>{
        const q=inv.transformPoint({x:x+(p.x-sx)*w/sw,y:y+(p.y-sy)*h/sh});
        return [q.x,q.y];
      });
      scratch=null;pins=[];
    }
    return draw.call(this,img,...args);
  };
}
// Dye just two inks for one submission. The ordinary masks, folded face,
// far/near performer, native contacts, and pixels hidden by hands remain.
export async function projectedInk(){
  const pen=CanvasRenderingContext2D.prototype,q=GPUQueue.prototype;
  const stroke=pen.stroke,draw=pen.drawImage,copy=q.copyExternalImageToTexture;
  const run={};let timer;
  try{
    return await new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error("No inked master reached the moving company")),15000);
      pen.stroke=penStroke(stroke,run);pen.drawImage=hands(draw,run);
      q.copyExternalImageToTexture=function(src,dst,size){
        if(dst.texture.label!=="Moving company and machinery" || src.source!==run.plane)return copy.call(this,src,dst,size);
        try{
          const stage=sample(src.source,run.matrix);
          resolve({desk:run.atDesk,stage,palms:run.palms,physical:globalThis.inkRead()});
        }catch(error){reject(error);}
        return undefined;
      };
    });
  }finally{clearTimeout(timer);q.copyExternalImageToTexture=copy;pen.drawImage=draw;pen.stroke=stroke;}
}
