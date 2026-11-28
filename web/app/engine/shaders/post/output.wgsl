// From scene-linear radiance to the display. Paint lit by the house's plain
// light shows exactly as it was painted: decoding a painting and encoding the
// result are inverses. Light beyond paper white rolls off smoothly instead of
// clipping. The circle's grade is
// gentle: contrast and saturation are the identity at 1. Then the
// theatre's darkened edges, film grain and dither; grain and dither use the
// frame seed, which stays fixed when the player asks for less motion.
@group(0) @binding(0) var<uniform> look: Look;
@group(0) @binding(1) var smoothing: sampler;
@group(0) @binding(2) var hdr: texture_2d<f32>;
@group(0) @binding(3) var bloom: texture_2d<f32>;

const luma = vec3f(0.2126, 0.7152, 0.0722);
const paperWhite = 0.8;

// A soft shoulder on each channel: the identity up to paperWhite, then an
// asymptote at 1 with a continuous slope. Like film, a hot orange highlight
// passes through yellow toward white instead of clipping flat.
fn rolloff(c: vec3f) -> vec3f {
    let over = max(c - paperWhite, vec3f(0.0)) / (1.0 - paperWhite);
    return min(c, vec3f(paperWhite)) + (1.0 - paperWhite) * over / (1.0 + over);
}

// Contrast about middle grey and saturation about luminance (ASC CDL power
// and saturation), applied to scene-linear light.
fn grade(c: vec3f) -> vec3f {
    let contrasted = 0.18 * pow(max(c, vec3f(0.0)) / 0.18, vec3f(look.grade.x));
    let y = dot(contrasted, luma);
    return max(vec3f(0.0), y + look.grade.y * (contrasted - y));
}

fn vignette(uv: vec2f) -> f32 {
    let q = (uv - 0.5) * vec2f(1.0, 0.82);
    return 1.0 - look.exposure.z * smoothstep(0.18, 0.72, length(q));
}

fn hash(p: vec2f) -> f32 {
    var q = fract(p * vec2f(0.1031, 0.1030));
    q += dot(q, q.yx + 33.33);
    return fract((q.x + q.y) * q.x);
}

// The inverse of srgbLinear, which decodes the paintings.
fn encodeDisplay(linear: vec3f) -> vec3f {
    return pow(clamp(linear, vec3f(0.0), vec3f(1.0)), vec3f(1.0 / 2.2));
}

@fragment
fn outputFragment(input: Vertex) -> @location(0) vec4f {
    let scene = textureSampleLevel(hdr, smoothing, input.uv, 0.0).rgb;
    let glow = textureSampleLevel(bloom, smoothing, input.uv, 0.0).rgb;
    let exposed = mix(scene, glow, look.exposure.y) * look.exposure.x * vignette(input.uv);
    let display = rolloff(grade(exposed));
    var encoded = encodeDisplay(display);
    let seed = input.position.xy + vec2f(look.frame.y * 37.0, look.frame.y * 17.0);
    let y = dot(encoded, luma);
    let grain = (hash(seed) + hash(seed + 71.3) - 1.0) * look.exposure.w * (0.35 + 2.6 * y * (1.0 - y));
    let dither = (hash(seed * 1.37 + 11.0) - hash(seed * 0.71 + 3.0)) / 255.0;
    encoded += vec3f(grain + dither);
    return vec4f(encoded, 1.0);
}
