// Retain the original Canvas crop at the exact point its directional dye is
// laid over it. Different projectors can rasterise a minified WebP edge into
// different coverage. Compare each projector with the albedo it actually used.
function paper(w,h){
  const c=document.createElement("canvas");c.width=w;c.height=h;
  return c.getContext("2d",{willReadFrequently:true});
}
export function retainCanvasAlbedo(stage,draw){
  const prototype=CanvasRenderingContext2D.prototype,original=prototype.drawImage;
  const copy=paper(stage.width,stage.height);
  let scratch,untinted;
  prototype.drawImage=function(source,...args){
    if(source instanceof HTMLCanvasElement && args.length===8 && this.globalCompositeOperation==="source-atop"){
      scratch=this.canvas;
      untinted=paper(scratch.width,scratch.height);
      original.call(untinted,scratch,0,0);
    }
    if(scratch && source===scratch && this.canvas===stage){
      copy.setTransform(this.getTransform());
      copy.globalAlpha=this.globalAlpha;
      original.call(copy,untinted.canvas,...args);
    }
    return original.call(this,source,...args);
  };
  try{draw();}finally{prototype.drawImage=original;}
  if(!untinted)throw Error("The Canvas costume never reached its own crop");
  return copy.getImageData(0,0,stage.width,stage.height).data;
}
