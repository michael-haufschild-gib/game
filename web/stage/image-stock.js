// Both the fly gallery and the wardrobe may have a restored painting while
// the network is still bringing the next sheet. A late decode belongs to
// the set which requested it only while that sheet can still be used.
export function imageStock(open,now=performance.now.bind(performance),initial=[]) {
  const cache=new Map(initial),pending=new Map(),failed=new Map();
  let retained=null;
  function fetchSheet(key) {
    if(!key || cache.has(key))return cache.get(key);
    if(pending.has(key))return pending.get(key);
    const retry=failed.get(key);
    if(now()<(retry?.after ?? 0))return null;
    const loading=open(key).then(image=>{
      if(!retained || retained.has(key))cache.set(key,image);
      failed.delete(key);
      return image;
    }).catch(()=>{
      const delay=Math.min(30000,(retry?.delay ?? 500)*2);
      failed.set(key,{delay,after:now()+delay});
      return null;
    }).finally(()=>pending.delete(key));
    pending.set(key,loading);
    return loading;
  }
  return {
    request:fetchSheet,
    get:key=>cache.get(key),
    first:()=>cache.values().next().value,
    retain(keys) {
      retained=new Set(keys);
      for(const key of cache.keys())if(!retained.has(key))cache.delete(key);
      for(const key of retained)fetchSheet(key);
    },
  };
}
