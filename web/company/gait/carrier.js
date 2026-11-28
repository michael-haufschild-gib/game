// A boot on a sliding boat travels with that board. The boot still ashore
// stays on the quay until it is lifted.
function aboard(x, deck) {
  return deck.scene >= 0 && x >= deck.left && x <= deck.right && deck.right > deck.left;
}

function transfer(mark, previous, current) {
  const x = previous.x + mark - previous.walked;
  let contact = x;
  const same = previous.scene === current.scene && current.right > current.left;
  const adjoining = current.left === previous.right || current.right === previous.left;
  if (same && !adjoining && aboard(x, previous)) {
    const fraction = (x - previous.left) / (previous.right - previous.left);
    contact = current.left + fraction * (current.right - current.left);
  }
  return current.walked + contact - current.x;
}

export function carryFeet(motion, state, x, walked) {
  const body = state.locomotion;
  const previous = motion.carrier;
  const current = { x, walked, scene: body?.supportScene ?? -1, left: body?.deckLeft, right: body?.deckRight };
  motion.carrier = current;
  if (!previous || !motion.feet || (previous.scene < 0 && current.scene < 0)) return;
  for (const foot of motion.feet) foot.at = transfer(foot.at, previous, current);
  if (motion.swing) {
    motion.swing.from = transfer(motion.swing.from, previous, current);
    motion.swing.to = transfer(motion.swing.to, previous, current);
  }
}
