// The two ears on the pot are unequal. The brown loop was fired on the
// left, the cracked loop with the blue rag sits slightly higher on the right.
const crop=320;
export const potFrame=[-.52,-.405,1.04,1.04];
const local=(pixel,start,size)=>start+size*pixel/crop;

export function bowlEar(dish,width,side){
  const x=side<0?27:285,y=side<0?158:155;
  return [dish[0]+width*local(x,potFrame[0],potFrame[2]),
    dish[1]+width*local(y,potFrame[1],potFrame[3])];
}

// The raw clay lip runs from x=37 to x=266 within the pottery cell.
// The edge facing the boy is behind the water and the near edge stays dry.
export function bowlMouth(width){
  const x=width*local(151,potFrame[0],potFrame[2]),y=width*local(132,potFrame[1],potFrame[3]);
  return {x,y,rx:width*.337,ry:width*.056};
}
