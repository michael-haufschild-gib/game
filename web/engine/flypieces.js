// A close hanging piece sits in front of the action and crosses the lens faster
// than the floor. Coordinates below are its actual anchor on the continuous fly.
const parts=new Map([
  [0,[0,66,-12,191,166]],[2,[0,875,-18,119,97]],[5,[10,140,22,127,102]],
  [7,[1,117,-5,215,150]],[9,[11,793,-26,184,129]],[12,[1,775,-32,164,121]],
  [14,[2,112,-6,200,171]],[17,[2,717,-19,143,141]],[20,[2,874,6,124,91]],
  [21,[3,77,-12,173,171]],[24,[3,851,-27,226,201]],[26,[10,169,4,131,125]],
  [28,[4,92,-17,236,181]],[31,[4,850,-24,250,151]],[34,[4,130,-19,158,126]],
  [35,[5,110,-19,190,186]],[38,[10,835,-36,113,98]],[41,[5,748,-47,238,181]],
  [42,[6,100,-13,208,174]],[45,[6,775,-30,241,152]],[48,[6,174,-21,254,199]],
  [49,[7,113,0,220,139]],[52,[7,825,-15,212,114]],[54,[7,131,-10,231,157]],
  [56,[8,151,-24,208,172]],[58,[8,839,-26,130,110]],[62,[8,772,-23,237,183]],
  [63,[9,745,6,187,114]],
]);

export function nearbyPieces(center) {
  const camera=Math.max(0,Math.floor(center/960)), result=[];
  for(let scene=Math.max(0,camera-1);scene<=Math.min(63,camera+1);scene++){
    const piece=parts.get(scene);
    if(!piece)continue;
    const [id,x,y,w,h]=piece;
    const depth=1.18+(scene%3)*.035;
    const left=480+(scene*960+x-center)*depth-w/2;
    if(left>960 || left+w<0)continue;
    result.push({id,left,top:y,width:w,height:h,flip:scene%3===2?1:0});
  }
  return result;
}

export function projectPieces(buffer,offset,center) {
  buffer.fill(0,offset,offset+24);
  for(const [i,p] of nearbyPieces(center).entries()){
    buffer.set([p.left,p.top,p.width,p.height],offset+i*4);
    buffer.set([p.id,p.flip,0,0],offset+12+i*4);
  }
}

export function drawPieces(ctx,sheet,pieces) {
  for(const p of pieces){
    const x=(p.id%4)*256,y=Math.floor(p.id/4)*192;
    ctx.save();
    ctx.translate(p.left+(p.flip?p.width:0),p.top);
    ctx.scale(p.flip?-1:1,1);
    ctx.drawImage(sheet,x,y,256,192,0,0,p.width,p.height);
    ctx.restore();
  }
}
