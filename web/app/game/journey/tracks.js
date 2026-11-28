// Locks on these physical slides constrain the hand to one axis. Angled rails
// and linkages keep both axes available to the native projection.
const HORIZONTAL = new Map([
  [21,[0,1,2]], [22,[2]], [23,[1,2]], [24,[3]], [25,[0,2]], [26,[2,4]], [27,[0,1]],
  [29,[0]], [31,[0]], [32,[0,2]], [34,[0]], [42,[0]], [43,[0,1,2]], [44,[1,2]],
  [45,[1,2]], [47,[3]], [48,[0]], [49,[1]], [50,[0]], [52,[2,3,4,5]],
  [53,[1]], [54,[3]], [55,[3,4,5]], [56,[0,1]], [57,[2]], [58,[0,1]], [59,[0,2]],
  [60,[6]], [61,[0]], [62,[0,3]],
]);
const VERTICAL = new Map([
  [6,[5]],
  [24,[6]], [25,[1]], [27,[4]], [28,[1]], [30,[2,3]], [32,[1]], [34,[1,2]],
  [42,[2]], [44,[0]], [46,[2,3,4]], [47,[4]], [48,[2]],
  [51,[0,1]], [52,[0,1]], [53,[3]], [54,[1,4]], [57,[0,1,4]], [59,[3]], [62,[4]],
]);

export function railAxis(scene, id) {
  if (HORIZONTAL.get(scene)?.includes(id)) return "x";
  if (VERTICAL.get(scene)?.includes(id)) return "y";
  return null;
}
