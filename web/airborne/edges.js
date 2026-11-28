const cross=(x,y,u,v)=>x*v-y*u;

function rootInSpan(a,b,c){
  if(Math.abs(a)<1e-9)return Math.abs(b)<1e-9?Infinity:-c/b;
  const discriminant=b*b-4*a*c;
  if(discriminant<0)return Infinity;
  const root=Math.sqrt(discriminant);
  const lo=(-b-root)/(2*a),hi=(-b+root)/(2*a);
  return lo>=0 && lo<=1 ? lo : hi;
}
function arrival(start,end,left,span,under){
  const rx=start.x-left.x,ry=start.y-left.y;
  const dx=end.x-start.x-left.dx,dy=end.y-start.y-left.dy;
  const a=cross(span.dx,span.dy,dx,dy);
  const b=cross(span.x,span.y,dx,dy)+cross(span.dx,span.dy,rx,ry);
  const c=cross(span.x,span.y,rx,ry);
  if(under ? c<0 || a+b+c>0 : c>.001 || a+b+c<0)return Infinity;
  return rootInSpan(a,b,c);
}
function along(start,end,e,t){
  const x=start.x+(end.x-start.x)*t,y=start.y+(end.y-start.y)*t;
  const dx=e.span.x+e.span.dx*t,dy=e.span.y+e.span.dy*t;
  const rx=x-e.left.x-e.left.dx*t,ry=y-e.left.y-e.left.dy*t;
  return (rx*dx+ry*dy)/(dx*dx+dy*dy);
}
function outside(e,l,r,t,b){return e.minX>r || e.maxX<l || e.minY>b || e.maxY<t;}
export function contact(start,end,edges,skip){
  let closest=Infinity,found=null;
  const l=Math.min(start.x,end.x),r=Math.max(start.x,end.x);
  const t=Math.min(start.y,end.y),b=Math.max(start.y,end.y);
  for(const e of edges){
    if(e.id===skip || outside(e,l,r,t,b))continue;
    const under=end.kind==="cinder" && cross(e.span.x,e.span.y,start.x-e.left.x,start.y-e.left.y)>0;
    const f=arrival(start,end,e.left,e.span,under);
    if(!(f>=0 && f<=1 && f<closest))continue;
    const u=along(start,end,e,f);
    if(!(u>=0 && u<=1))continue;
    found={edge:e,u,under};closest=f;
  }
  return found;
}
export function edgeAt(e,u){
  return {x:e.a[0]+(e.b[0]-e.a[0])*u,y:e.a[1]+(e.b[1]-e.a[1])*u};
}
function moving(a,b,c,d){
  return {x:a[0]-b[0],y:a[1]-b[1],dx:c[0]-d[0]-a[0]+b[0],dy:c[1]-d[1]-a[1]+b[1]};
}
export class Edges {
  constructor(previous){this.old=previous;this.items=[];this.byId=new Map();}
  add(id,a,b,kind,details={}){
    const prior=this.old?.get(id),pa=prior?.a??a,pb=prior?.b??b;
    const e={id,a,b,kind,...details,left:{x:pa[0],y:pa[1],dx:a[0]-pa[0],dy:a[1]-pa[1]},
      span:moving(pb,pa,b,a),minX:Math.min(a[0],b[0],pa[0],pb[0]),maxX:Math.max(a[0],b[0],pa[0],pb[0]),
      minY:Math.min(a[1],b[1],pa[1],pb[1]),maxY:Math.max(a[1],b[1],pa[1],pb[1])};
    this.byId.set(id,e);this.items.push(e);
  }
}
