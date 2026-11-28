// A backcloth and its depth map in one texture: rgb is the painting, alpha
// the distance (1 at the stage lip). A plate without a current depth map
// gets the depth implied by its registered floor line, so changing a
// painting never leaves the haze without a distance to work from.
@group(0) @binding(0) var smoothing: sampler;
@group(0) @binding(1) var plate: texture_2d<f32>;
@group(0) @binding(2) var depth: texture_2d<f32>;

fn registeredDepth(uv: vec2f) -> f32 {
    let y = uv.y * 540.0;
    if y > 423.0 { return mix(0.55, 1.0, (y - 423.0) / 117.0); }
    return 0.16 + 0.34 * smoothstep(0.0, 423.0, y);
}

@fragment
fn plateFragment(input: Vertex) -> @location(0) vec4f {
    let colour = textureSampleLevel(plate, smoothing, input.uv, 0.0).rgb;
    let measured = textureSampleLevel(depth, smoothing, input.uv, 0.0);
    let distance = select(registeredDepth(input.uv), measured.r, measured.a > 0.5);
    return vec4f(colour, distance);
}
