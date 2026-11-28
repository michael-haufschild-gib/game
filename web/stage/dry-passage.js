// The apron canal continues behind these enclosed rooms. Both shore picking
// and the two renderers use the same extent of the dry side of the wall.
const spans=[
  [3*960+826,4*960+66],[9*960+785,9*960+938],[19*960+845,20*960+258],
  [24*960+897,25*960+20],[46*960+846,47*960+271],
];
export function dryAt(x) {
  return spans.some(([start,end])=>x>start && x<end);
}
export function dryInFrame(base) {
  const hit=spans.find(([start,end])=>end>base && start<base+960);
  return hit?[hit[0]-base,hit[1]-base]:[-1,-1];
}
export function wetRects(ctx,left,extent) {
  const [start,end]=extent,right=left+960;
  if(end<=left || start>=right || start===end) {ctx.rect(left,0,960,540);return;}
  if(start>left)ctx.rect(left,0,start-left,540);
  if(end<right)ctx.rect(end,0,right-end,540);
}
