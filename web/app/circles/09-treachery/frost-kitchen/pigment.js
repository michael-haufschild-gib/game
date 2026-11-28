const ramp=n=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};

// Coordinates are on the original 960 × 540 drawing. The ice in front of
// the lower left corner cuts across the range; it cannot receive its light.
function aperture(x,y) {
  const roof=207+.208*(x-101);
  const jamb=99+.82*Math.max(0,y-269);
  return ramp((y-roof)/8)*ramp((y-200)/8)*ramp((x-jamb)/6)*
    ramp((249-x)/8)*ramp((316-y)/9);
}

function stoveMouth(x,y) {
  const across=(x-169)/20,above=(y-278)/13;
  return ramp((1-across*across-above*above)/.5);
}

function reflected(x,y) {
  // The legs interrupt the reflected range; only colour actually emitted
  // by it will be removed. Hairline white fractures pass through untouched.
  const axis=166-(y-470)*.12;
  const width=96-.13*Math.abs(y-481);
  return ramp((width-Math.abs(x-axis))/22)*ramp((y-422)/24)*ramp((540-y)/22);
}

export const kitchenPaper=[
  {left:96,top:205,right:251,bottom:317,coverage:aperture,throat:stoveMouth,mirror:false},
  {left:65,top:422,right:265,bottom:540,coverage:reflected,throat:()=>0,mirror:true},
];

export function subtractRangeLight(rgb,i,x,y,paper) {
  const r=rgb[i],g=rgb[i+1],b=rgb[i+2];
  const warmth=r-b;
  if(warmth<=3)return;
  const mask=paper.coverage(x,y)*ramp((warmth-3)/19);
  if(mask===0)return;
  const reflectedLuma=.82*b+.085*g+.025*r;
  const roomLuma=(.64*b+.09*g+.025*r)*(1-.56*paper.throat(x,y));
  const shade=paper.mirror?reflectedLuma:roomLuma;
  rgb[i]=r+(.93*shade-r)*mask;
  rgb[i+1]=g+(shade-g)*mask;
  rgb[i+2]=b+(1.075*shade-b)*mask;
}
