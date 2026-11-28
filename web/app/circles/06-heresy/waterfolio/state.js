export const bottomMarks=[[448,382],[458,390]];
export const glassDepth=level=>394-79*level;
export const limeRing=glassDepth(.66);

export function readWaterfolio(w) {
  const paths=first=>[0,1].map(i=>({x:w.meter(first+2*i),y:w.meter(first+2*i+1)}));
  return {image:paths(9),witness:paths(13),draining:w.meter(17),dry:Boolean(w.meter(18)),
    aligned:Boolean(w.meter(19)),wetWitness:Boolean(w.meter(7))};
}
