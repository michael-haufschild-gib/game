export const paperX=t=>566+133*t;
export const lipY=[319,342];

// Reflect the actual paper about an inclined horizontal axis.
export const glassToStage=[1,-.055,0,-.88,0,183+.055*632+.88*326];
export function inGlass(x,y){
  const [a,b,c,d,e,f]=glassToStage;
  return [a*x+c*y+e,b*x+d*y+f];
}
