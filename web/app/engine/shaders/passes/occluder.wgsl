// Half-resolution coverage of the cards: red is the working cutout plane,
// green the performers. Its mips give soft card shadows and the air marches.
@fragment
fn occluderFragment(input: Vertex) -> @location(0) vec4f {
    let texel = 0.25 / vec2f(textureDimensions(company));
    var cards = 0.0;
    var people = 0.0;
    for (var k = 0u; k < 4u; k++) {
        let offset = vec2f(f32(k & 1u), f32(k >> 1u)) * 2.0 - 1.0;
        let uv = input.uv + offset * texel * 2.0;
        cards += textureSampleLevel(company, ink, uv, 0.0).a;
        people += textureSampleLevel(performers, ink, uv, 0.0).a;
    }
    return vec4f(cards * 0.25, people * 0.25, 0.0, 1.0);
}
