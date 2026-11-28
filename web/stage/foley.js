const cues = {
  1: [33,"foley/boot",.34], 2: [41,"foley/boot",.48],
  6: [19,"foley/climb",.34], 7: [43,"foley/water",.49], 8: [37,"material/cloth",.39],
};
export function footfall(state, motion, effect) {
  const move=state.locomotion;
  if (!move) return;
  if ((motion.mode===3 || motion.mode===4) && move.mode<3) effect("foley/landing",.6);
  const x=state.actorWorldX,y=state.floorY;
  const travel=Math.min(16,Math.hypot(x-motion.x,y-motion.y));
  motion.distance+=Number.isFinite(travel)?travel:0;
  motion.x=x;motion.y=y;motion.mode=move.mode;
  const cue=cues[move.mode];
  if (!cue || motion.distance<cue[0]) return;
  motion.distance%=cue[0];
  const ice=state.circle===8 && move.mode<=2;
  effect(ice?"foley/ice":cue[1],cue[2]);
}
