// The late fourth stone catches the higher edge, where Tessa holds the lid.
// Each impulse contributes to both the vertical settling and the unequal roll.
export const blows=[
  [.220,-20,.96],[.247,-11,.63],[.270,-2,.79],[.312,13,1.12],[.342,21,.72],
];
export function weight(progress){
  let depression=0,roll=0;
  for(const [time,arm,mass] of blows){
    const age=(progress-time)/.12;
    if(age<0||age>.9)continue;
    const rebound=mass*Math.sin(age*16)*Math.exp(-age*5.4);
    depression+=rebound*3.1;roll+=rebound*arm*.0042;
  }
  return {depression,roll};
}
