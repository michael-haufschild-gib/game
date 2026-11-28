// Value noise for drifting haze. Deterministic in position and time, so a
// frozen clock (reduced motion) freezes the air as well.
fn hash12(p: vec2f) -> f32 {
    var q = fract(p * vec2f(0.1031, 0.1030));
    q += dot(q, q.yx + 33.33);
    return fract((q.x + q.y) * q.x);
}

fn valueNoise(p: vec2f) -> f32 {
    let i = floor(p);
    let f = fract(p);
    let u = f * f * (3.0 - 2.0 * f);
    let a = hash12(i);
    let b = hash12(i + vec2f(1.0, 0.0));
    let c = hash12(i + vec2f(0.0, 1.0));
    let d = hash12(i + vec2f(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

fn drift(p: vec2f) -> f32 {
    var sum = 0.0;
    var amplitude = 0.5;
    var q = p;
    for (var octave = 0; octave < 3; octave++) {
        sum += amplitude * valueNoise(q);
        q = q * 2.03 + vec2f(17.1, 9.4);
        amplitude *= 0.5;
    }
    return sum / 0.875;
}

// Interleaved gradient noise (Jimenez 2014): per-pixel jitter for ray marches.
fn gradientNoise(pixel: vec2f) -> f32 {
    return fract(52.9829189 * fract(dot(pixel, vec2f(0.06711056, 0.00583715))));
}
