const columns=128,rows=24;
const clamp=(n,limit)=>Math.max(0,Math.min(limit,n));

// Fixed cell centres of both native reaches. A distant world position
// outside the moving reach sees the surveyed, undisturbed waterline.
export function fieldHeight(field,local,z){
  if(local<0 || local>960)return 0;
  const col=clamp(local/7.5-.5,columns-1),row=clamp(z/6.25-.5,rows-1);
  const left=Math.floor(col),right=Math.min(left+1,columns-1);
  const mix=i=>field[i+left]+(field[i+right]-field[i+left])*(col-left);
  const low=Math.floor(row),along=mix(low*columns);
  return along+(mix(Math.min(low+1,rows-1)*columns)-along)*(row-low);
}
