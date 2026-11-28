const smooth=n=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
const pair=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];

// Hip offset, spine and neck pitch, then shoulder-to-wrist vectors. Mara's
// far arm passes behind her coat, so the elbow must break the outline.
const position=(hip,lean,look,near,far)=>({hip,lean,look,near,far});
const turns=new Map([
  [16,[
    position([-3,6], .34,.20,[1,35],[18,11]),
    position([2,3], .12,-.16,[-4,32],[23,20]),
  ]],
  [26,[
    position([-1,3], .11,.29,[26,12],[23,24]),
    position([0,1], .04,.21,[23,15],[24,22]),
  ]],
  [45,[
    position([-5,5],-.23,-.12,null,[35,10]),
    position([-2,4],-.08,.18,null,[15,30]),
  ]],
  [63,[
    position([-2,3], .19,.34,[27,24],[-4,32]),
    position([-3,2], .06,.29,[12,32],[-3,32]),
  ]],
]);
const duration=new Map([[16,1.72],[26,2.24],[45,1.83],[63,2.48]]);

function wrist(a,b,t) {return a?pair(a,b,t):null;}
export function witnessScore(scene,elapsed,reduced) {
  const phase=elapsed/(reduced?1.45:duration.get(scene));
  const [first,last]=turns.get(scene);
  const transfer=reduced?0:smooth((phase-.34)/.33);
  const weight=smooth(phase/.19)*(1-smooth((phase-.73)/.27));
  return {weight,hip:pair(first.hip,last.hip,transfer),lean:mix(first.lean,last.lean,transfer),
    look:mix(first.look,last.look,transfer),near:wrist(first.near,last.near,transfer),
    far:wrist(first.far,last.far,transfer),finished:phase>=1};
}
