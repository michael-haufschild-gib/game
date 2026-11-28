const fit=(key,[x,y],[w,h],[ax,ay],angle=0,mirror=1)=>({key,x,y,w,h,ax,ay,angle,mirror});
const burnt=[.51,.56],pin=[.50,.14];
const bookWidth=62,bookHeight=51,studyX=622,studyY=319+(studyX-331)*(295-319)/(655-331);

export function chapelOptic(s){
  const wick=s.props[7],lip=s.props[3];
  return {x:wick.x,y:wick.y,angle:lip.angle,lipX:lip.x,lipY:lip.y,aperture:3.4};
}

// Coordinates x,y give the point in the real machine, ax,ay the point in
// its cutout. The door stays pinned to its east jamb as its width changes.
export function chapelPart(p,props){
  switch(p.id){
  case 0:return fit("louver",[p.x,p.y-43],[64,40],[.5,.52]);
  case 1:return fit("tongue",[p.x,p.y],[37,12],[.84,.51]);
  case 2:return fit("door",[731,303],[Math.max(4,(731-p.x)/.88),72],[0,0],0,-1);
  case 3:return fit("hood",[props[7].x,props[7].y],[65,44],[.96-42/65,.56],p.angle);
  case 4:return fit("card",[p.x,p.y],[37,24],[.50,.60],p.angle);
  case 5:return fit("book",[p.x,p.y],[bookWidth,bookHeight],[burnt[0]+(652-studyX)/bookWidth,
      burnt[1]+(329-studyY)/bookHeight],p.angle);
  case 7:return fit("stand",[p.x,p.y],[31,105],[.51,.018]);
  default:return null;
  }
}
export function toPaper(a,x,y){
  const dx=x-a.x,dy=y-a.y,c=Math.cos(a.angle),s=Math.sin(a.angle);
  return [a.ax*a.w+a.mirror*(dx*c+dy*s),a.ay*a.h+dy*c-dx*s];
}
export function ontoStage(a,u,v){
  const dx=(u-a.ax)*a.w*a.mirror,dy=(v-a.ay)*a.h;
  const c=Math.cos(a.angle),s=Math.sin(a.angle);
  return [a.x+dx*c-dy*s,a.y+dx*s+dy*c];
}
export const ashPan=()=>fit("pan",[444,382.5],[138,26],[.5,.5]);

export function fittedBook(s){
  const book=chapelPart(s.props[5],s.props);
  const hand=s.action;
  if(s.complete && hand?.propId===5 && hand.phase==="withdraw"){
    book.angle+=.116*Math.sin(Math.PI*hand.progress);
  }
  return book;
}

export function chapelMarks(s){
  const parts=s.props;
  return {burn:ontoStage(fittedBook(s),...burnt),
    cardPin:ontoStage(chapelPart(parts[4],parts),...pin),receiver:[parts[6].x,parts[6].y],
    lip:[parts[3].x,parts[3].y],wick:[parts[7].x,parts[7].y]};
}
