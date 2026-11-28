const smooth = n => n * n * (3 - 2 * n);

export function turnBoots(motion, face, dt) {
  if (motion.direction !== face && motion.direction) {
    const leading = (motion.feet[1].at - motion.feet[0].at) * face > 0;
    const first = motion.swing?.i ?? Number(leading);
    const from = motion.feet.map(foot => foot.heading ?? motion.direction);
    motion.pivot = { age: 0, first, from };
  }
  motion.direction = face;
  const pivot = motion.pivot;
  if (!pivot) return;
  pivot.age += dt;
  for (const [i, foot] of motion.feet.entries()) {
    const start = i === pivot.first ? 0 : .13;
    const progress = Math.max(0, Math.min(1, (pivot.age - start) / .13));
    foot.heading = pivot.from[i] + (face - pivot.from[i]) * smooth(progress);
  }
  if (pivot.age >= .26) motion.pivot = null;
}
