// One simulation tick per presented frame, using that frame's own duration.
// A display faster than the ceiling presents every n-th refresh so the
// cadence stays even: a 120 Hz phone paints at 60, a 144 Hz desktop at 144.
// Steps are snapped to whole refreshes so timer noise never jitters motion.
const longest = 100;

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

export function stageClock({ ceiling = 165 } = {}) {
  let previous, period = 1000 / 60, sincePaint = 0, samples = [];
  function observe(elapsed) {
    if (elapsed < 3 || elapsed > 42) return;
    samples.push(elapsed);
    if (samples.length < 12) return;
    period = median(samples);
    samples = [];
  }
  const stride = () => Math.max(1, Math.ceil(1000 / (period * ceiling) - 1e-3));
  function step() {
    const whole = Math.max(1, Math.round(sincePaint / period));
    const snapped = Math.abs(sincePaint - whole * period) < 2 ? whole * period : sincePaint;
    sincePaint = 0;
    return Math.min(longest, snapped) / 1000;
  }
  return {
    get period() { return period; },
    get stride() { return stride(); },
    reset() { previous = undefined; sincePaint = 0; samples = []; },
    advance(now, ready, tick) {
      if (previous === undefined) { previous = now; return ready ? 0 : null; }
      const elapsed = Math.max(0, now - previous);
      previous = now;
      observe(elapsed);
      sincePaint += elapsed;
      if (!ready || sincePaint + 0.9 < period * stride()) return null;
      const seconds = step();
      tick(seconds);
      return seconds;
    },
  };
}
