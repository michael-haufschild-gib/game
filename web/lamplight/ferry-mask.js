const reach=4096;
const weights=[.25,.5,.25],stock=new WeakMap();

function opening(f,tip){
  const p=new Path2D(),y=tip+f.slope*reach,h=1+f.flare*reach;
  p.moveTo(0,tip-1);p.lineTo(reach,y-h);p.lineTo(reach,y+h);p.lineTo(0,tip+1);p.closePath();
  return p;
}
function around([l,t,r,b],tip){
  const up=Math.min((t-tip)/l,(t-tip)/r),down=Math.max((b-tip)/l,(b-tip)/r);
  const p=new Path2D();
  p.rect(-2,-reach,reach+4,2*reach);
  p.moveTo(l,t);p.lineTo(r,tip+r*up);p.lineTo(reach,tip+reach*up);
  p.lineTo(reach,tip+reach*down);p.lineTo(r,tip+r*down);p.lineTo(l,b);p.closePath();
  return p;
}
function cards(f){
  let layers=stock.get(f);
  if(!layers){
    layers=[-f.wickHalf,0,f.wickHalf].map(tip=>
      [opening(f,tip),...f.blades.map(b=>around(b,tip))]);
    stock.set(f,layers);
  }
  return layers;
}
export function clipFerry(c,f,x,y,i){
  c.translate(x,y);
  for(const path of cards(f)[i])c.clip(path,"evenodd");
  c.translate(-x,-y);
}
export function throughFerry(c,source,draw){
  const {lamp,shape}=source,alpha=c.globalAlpha;
  c.save();c.globalCompositeOperation="lighter";
  for(const [i,w] of weights.entries()){
    c.save();clipFerry(c,shape.ferry,lamp[0],lamp[1],i);
    c.globalAlpha=alpha*w;draw();c.restore();
  }
  c.restore();
}
