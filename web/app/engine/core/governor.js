// Dynamic resolution. Frames that take clearly longer than the display's
// refresh lower the render scale; a long run of frames on time raises it.
// The scale moves in steps with hysteresis so targets are rarely rebuilt.
export function resolutionGovernor({ lowest = 0.55, highest = 1, step = 0.1 } = {}) {
  let scale = highest, late = 0, onTime = 0, period = 1000 / 60;
  const recent = [];
  function learnPeriod(interval) {
    recent.push(interval);
    if (recent.length < 30) return;
    const sorted = [...recent].sort((a, b) => a - b);
    period = Math.max(4, sorted[7]);
    recent.length = 0;
  }
  return {
    get scale() { return scale; },
    observe(interval) {
      if (!(interval > 2 && interval < 250)) return scale;
      learnPeriod(interval);
      if (interval > period * 1.45) { late++; onTime = 0; } else { onTime++; late = Math.max(0, late - 0.25); }
      if (late >= 12 && scale > lowest) { scale = Math.max(lowest, +(scale - step).toFixed(3)); late = 0; }
      else if (onTime >= 240 && scale < highest) { scale = Math.min(highest, +(scale + step / 2).toFixed(3)); onTime = 0; }
      return scale;
    },
    reset() { late = 0; onTime = 0; recent.length = 0; },
  };
}

// What each scale level may spend on the air.
export function qualityFor(scale, coarse) {
  return {
    scale,
    air: coarse || scale < 0.8 ? 0.34 : 0.5,
    shafts: coarse ? 0.67 : 1,
  };
}
