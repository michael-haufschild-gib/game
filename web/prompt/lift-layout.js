export const loadHook=[492,202],upperTurn=[736,202],fastEnd=[750,202];
export function fallPath(fall) {
  return [loadHook,upperTurn,[fall.x-7,fall.y-7],[fall.x-5,fall.y-2],
    [fall.x,fall.y],[fall.x+5,fall.y-2],[fall.x+7,fall.y-7],fastEnd];
}
