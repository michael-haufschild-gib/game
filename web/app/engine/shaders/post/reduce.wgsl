// One level of a mip chain: a box of four bilinear taps.
@group(0) @binding(0) var smoothing: sampler;
@group(0) @binding(1) var source: texture_2d<f32>;

@fragment
fn reduceFragment(input: Vertex) -> @location(0) vec4f {
    let texel = 0.5 / vec2f(textureDimensions(source));
    var sum = vec4f(0.0);
    for (var k = 0u; k < 4u; k++) {
        let offset = vec2f(f32(k & 1u), f32(k >> 1u)) * 2.0 - 1.0;
        sum += textureSampleLevel(source, smoothing, input.uv + offset * texel, 0.0);
    }
    return sum * 0.25;
}
