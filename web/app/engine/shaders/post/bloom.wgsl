// Physically based bloom (Jimenez, "Next Generation Post Processing in Call
// of Duty: Advanced Warfare", 2014): a 13-tap downsample chain and a tent
// upsample, blended additively. The first level averages by luminance so a
// single bright glint cannot flicker as it moves across texels.
@group(0) @binding(0) var smoothing: sampler;
@group(0) @binding(1) var source: texture_2d<f32>;

fn tap(uv: vec2f, offset: vec2f) -> vec3f {
    let texel = 1.0 / vec2f(textureDimensions(source));
    return textureSampleLevel(source, smoothing, uv + offset * texel, 0.0).rgb;
}

fn karis(c: vec3f) -> f32 {
    return 1.0 / (1.0 + dot(c, vec3f(0.2126, 0.7152, 0.0722)));
}

fn group4(a: vec3f, b: vec3f, c: vec3f, d: vec3f, weigh: bool) -> vec3f {
    if !weigh { return (a + b + c + d) * 0.25; }
    let wa = karis(a); let wb = karis(b); let wc = karis(c); let wd = karis(d);
    return (a * wa + b * wb + c * wc + d * wd) / (wa + wb + wc + wd);
}

fn downsample(uv: vec2f, weigh: bool) -> vec3f {
    let a = tap(uv, vec2f(-2.0, -2.0)); let b = tap(uv, vec2f(0.0, -2.0)); let c = tap(uv, vec2f(2.0, -2.0));
    let d = tap(uv, vec2f(-1.0, -1.0)); let e = tap(uv, vec2f(1.0, -1.0));
    let f = tap(uv, vec2f(-2.0, 0.0)); let g = tap(uv, vec2f(0.0, 0.0)); let h = tap(uv, vec2f(2.0, 0.0));
    let i = tap(uv, vec2f(-1.0, 1.0)); let j = tap(uv, vec2f(1.0, 1.0));
    let k = tap(uv, vec2f(-2.0, 2.0)); let l = tap(uv, vec2f(0.0, 2.0)); let m = tap(uv, vec2f(2.0, 2.0));
    var result = group4(d, e, i, j, weigh) * 0.5;
    result += group4(a, b, f, g, weigh) * 0.125;
    result += group4(b, c, g, h, weigh) * 0.125;
    result += group4(f, g, k, l, weigh) * 0.125;
    result += group4(g, h, l, m, weigh) * 0.125;
    return result;
}

@fragment
fn bloomFirst(input: Vertex) -> @location(0) vec4f {
    return vec4f(max(downsample(input.uv, true), vec3f(0.0)), 1.0);
}

@fragment
fn bloomDown(input: Vertex) -> @location(0) vec4f {
    return vec4f(downsample(input.uv, false), 1.0);
}

@fragment
fn bloomUp(input: Vertex) -> @location(0) vec4f {
    var sum = tap(input.uv, vec2f(0.0)) * 4.0;
    sum += (tap(input.uv, vec2f(-1.0, 0.0)) + tap(input.uv, vec2f(1.0, 0.0))
        + tap(input.uv, vec2f(0.0, -1.0)) + tap(input.uv, vec2f(0.0, 1.0))) * 2.0;
    sum += tap(input.uv, vec2f(-1.0, -1.0)) + tap(input.uv, vec2f(1.0, -1.0))
        + tap(input.uv, vec2f(-1.0, 1.0)) + tap(input.uv, vec2f(1.0, 1.0));
    return vec4f(sum / 16.0, 1.0);
}
