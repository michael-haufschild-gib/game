function carLine(w){
  if(w.meter(3))return "The empty lift hangs where Mara found Lucia’s scarf.";
  if(w.meter(8))return w.prop(2,4)===2?
    "The blue eye holds on the bronze horns. The chest weighs down the opposite fall. Mara can lift the eye off.":
    "The eye is fast. Both platforms stay level with the sill. There is room for the chest on the far one.";
  if(w.prop(1,6))return "The blue eye hangs between the two bronze horns. Both platforms are alongside the sill.";
  return w.prop(4,2)>w.prop(1,2)?
    "The blue eye is still below the horns. Taking another fold of wind lifts it with the near platform.":
    "The blue eye has risen past the horns. Less wind lets it sink back towards them.";
}

function scarfAtWindow(w){
  if(w.meter(3))return "Only the polished peg is left in the window.";
  if(w.meter(8))return "The blue loop holds the boards level with the loading sill. The pink seam hangs a window higher.";
  const gap=w.prop(4,2)-w.meter(5);
  if(gap>8)return "Mara can see the pink stitching from the boards. The cloth hangs above her fingers.";
  if(gap< -8)return "The boards have climbed past the window. The pink seam hangs below the lip.";
  return "The brass guides still knock against the window. Mara waits for the boards to settle.";
}

export function weddingContact(w,p){
  switch(p.id){
    case 0:case 1:case 4:return carLine(w);
    case 2:return w.prop(2,4)===2?"The boards bow under the chest. The far fall bears its weight. At the loading sill the skids can run clear of their chocks.":
      "The chest has two worn skids under its lid straps. The same pale tracks run across the far platform.";
    case 3:return scarfAtWindow(w);
    case 5:return "The far platform has skid marks the width of the chest. The bronze horns stand on the fixed sill to its left.";
    case 6:return "The sail’s hem has rubbed this reefing mark into the post.";
    default:return "";
  }
}

export function afterWedding(w,id){
  if(id===2 && w.prop(2,4)!==2)return "The skids slip clear of the moving boards. Where the chest comes down, its straps creak.";
  if(w.prop(2,4)===2 && !w.meter(8))return w.prop(3,6)?
    "The laden far platform hangs still. The near one rests against the scarf.":
    "The chest draws the far fall down. Even with less sail the empty side can rise to the bridal window.";
  return weddingContact(w,{id});
}
