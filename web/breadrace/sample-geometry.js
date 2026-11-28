// The 0.7-full shallow sample cup shares the kitchen vessel's 18-unit depth.
export const cupLine = y=>y+11-18*.7;
export const pinchTip = (y,depth)=>cupLine(y)+1.4+depth*10;
