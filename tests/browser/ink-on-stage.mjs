// Wait for the specified original piece of scenery to reach an ordinary
// frame. A downloaded backdrop and an independently decoded performer can
// arrive on different frames, especially on a restored phone journey.
export async function tracePaint(page){
  await page.addInitScript(()=>{
    const p=globalThis.CanvasRenderingContext2D.prototype,draw=p.drawImage;
    const names=new WeakMap(),painted=new Set(),presented=new Set();
    p.drawImage=function(image,...args){
      if(!names.has(image)){
        const match=/\/assets\/(?:shades|props)\/([^/]+)\.webp$/u.exec(image.currentSrc??"");
        names.set(image,match?.[1]);
      }
      const key=names.get(image);
      if(key)painted.add(key);
      return draw.call(this,image,...args);
    };
    const queue=globalThis.GPUQueue.prototype,submit=queue.submit;
    queue.submit=function(...args){
      const result=submit.apply(this,args);
      for(const key of painted)presented.add(key);
      return result;
    };
    globalThis.hasScenery=name=>presented.has(name);
  });
}
export async function onStage(page,name){
  await page.waitForFunction(key=>globalThis.hasScenery?.(key),name,{timeout:15000});
}
