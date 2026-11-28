// Both heels turn onto the upstage edge of the same physical tread. The
// orthographic stage shows a quarter of its across-stage run vertically.
export function shareTread(body,state){
  const feet=state.locomotion?.passing;
  if(body.mode>2 || !feet || !feet.some(z=>z>0))return;
  const mean=(feet[0]+feet[1])/44;
  body.feet.forEach((f,i)=>{
    f.y-=feet[i]*.24;
    f.x-=feet[i]*.065;
  });
  body.hip[0]-=3.5*mean;
  body.hip[1]+=22*mean;
  body.lean+=.56*mean;
  body.shoulder=[body.hip[0]+31*Math.sin(body.lean),body.hip[1]-31*Math.cos(body.lean)];
}
