// Full voiced period after the pickup. Look below the lowest voice as well as
// above the highest, so a wrong octave remains observable in the output.
export function fundamental(data,rate){
  const a=Math.round(.06*rate),width=Math.round(.085*rate),scores=[];
  const stride=4;
  for(let lag=0;lag<=rate/70;lag++){
    let cross=0,left=0,right=0;
    for(let i=a;i<a+width;i+=stride){
      const x=data[i],y=data[i+lag];cross+=x*y;left+=x*x;right+=y*y;
    }
    scores.push(cross/Math.max(1e-9,Math.sqrt(left*right)));
  }
  const peaks=[];
  for(let k=Math.floor(rate/620);k<scores.length-1;k++){
    if(scores[k-1]<scores[k]&&scores[k]>=scores[k+1])peaks.push(k);
  }
  const top=Math.max(...peaks.map(k=>scores[k]));
  const lag=peaks.find(k=>scores[k]>=Math.max(.65,top-.032));
  return lag?Math.round(10*rate/lag)/10:0;
}
