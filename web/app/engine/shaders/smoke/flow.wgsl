// Each plume: x, y, the share of its heat that carries soot, heat.
struct Climate {
    plumes: array<vec4f,16>,
    flight: vec4f,
    actor: vec4f,
}
@group(0) @binding(0) var<uniform> air: Climate;
@group(0) @binding(1) var<storage, read> previous: array<vec4f>;
@group(0) @binding(2) var<storage, read_write> next: array<vec4f>;
@group(0) @binding(3) var figures: texture_2d<f32>;

const grid = vec2i(96, 54);
fn cell(p: vec2i) -> u32 {
    let c = clamp(p, vec2i(0), grid - 1);
    return u32(c.y * grid.x + c.x);
}
fn readFlow(p: vec2f) -> vec4f {
    if any(p < vec2f(-0.5)) || any(p > vec2f(grid) - 0.5) { return vec4f(0); }
    let base = vec2i(floor(p));
    let f = fract(p);
    return mix(mix(previous[cell(base)], previous[cell(base + vec2i(1,0))], f.x),
               mix(previous[cell(base + vec2i(0,1))], previous[cell(base + vec2i(1,1))], f.x), f.y);
}
fn plume(p: vec2f, source: vec4f) -> f32 {
    let relative = (p - source.xy) / vec2f(11.5, 15.0);
    return exp(-dot(relative, relative) * 0.6) * source.w;
}
@compute @workgroup_size(8, 6)
fn transport(@builtin(global_invocation_id) id: vec3u) {
    let i = vec2i(id.xy);
    let p = (vec2f(i) + 0.5) * 10.0;
    let dt = air.flight.x;
    let oldCell = vec2f(i) + vec2f(air.flight.y * 0.1, 0.0);
    let wind = readFlow(oldCell).xy;
    let carried = readFlow(oldCell - wind * dt * 0.1);
    var heat=0.0;
    var soot=0.0;
    for(var i=0u;i<u32(air.actor.w);i++){
        let source=air.plumes[i];
        if source.w>0.0{
            let warmth=plume(p,source);
            heat+=warmth;
            soot+=warmth*source.z;
        }
    }
    let density = max(0.0, carried.z * exp(-0.35 * dt) + soot * dt * 0.77);
    let temperature = max(0.0, carried.w * exp(-0.52 * dt) + heat * dt * 2.4);
    let eddy = sin(p.y * 0.038 + air.flight.z * 0.65) + 0.4 * sin(p.x * 0.061 - air.flight.z);
    let wake = exp(-dot(p-air.actor.xy, p-air.actor.xy)/980.0);
    let force = vec2f(air.flight.w + eddy * temperature * 13.0 + wake * air.actor.z * 0.25,
                      -40.0 * temperature + 3.6 * density);
    let velocity = (carried.xy + force * dt) * exp(-dt * 0.5);
    let size = vec2i(textureDimensions(figures));
    let texel = min(vec2i((vec2f(i) + 0.5) * vec2f(size) / vec2f(grid)), size - 1);
    let solid = textureLoad(figures, texel, 0).a;
    next[cell(i)] = vec4f(velocity * (1.0 - 0.82 * solid), density, temperature);
}
