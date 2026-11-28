// Aerial perspective: the lit stage seen through the haze. Distance comes from
// the plate's depth map (or its registered fallback); cards stand near the
// working plane. Local smoke and breath hang in front of both; close fly
// pieces hang in front of everything.
@group(2) @binding(7) var scene: texture_2d<f32>;
@group(2) @binding(8) var air: texture_2d<f32>;
@group(2) @binding(9) var veil: texture_2d<f32>;

fn surfaceDistance(p: vec2f, card: f32) -> f32 {
    let far = 1.0 - plateDepth(p);
    return mix(far, 0.1, card);
}

@fragment
fn aerialFragment(input: Vertex) -> @location(0) vec4f {
    let p = stagePoint(input.uv);
    let surface = textureSampleLevel(scene, ink, input.uv, 0.0);
    let haze = textureSampleLevel(air, ink, input.uv, 0.0);
    let opticalDepth = haze.a * (0.22 + surfaceDistance(p, surface.a) * look.fogShape.w);
    let transmission = exp(-opticalDepth);
    let local = textureSampleLevel(veil, ink, input.uv, 0.0);
    let seen = (surface.rgb * transmission + haze.rgb * (1.0 - transmission)) * local.a + local.rgb;
    return vec4f(closeScenery(p, seen), 1.0);
}
