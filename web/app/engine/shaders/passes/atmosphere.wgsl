// Air in front of the stage, at reduced resolution, in two layers.
// The haze fills the house: RGB is the light it receives (lamps through their
// apertures, interrupted by the cards between the air and each lamp, plus the
// circle's ambient air) and alpha its density, which the aerial pass turns
// into transmission by distance. Local media hang where they rise: warm
// smoke over flames and the condensed breath of the cold rooms. Each scatters
// stage light with its own albedo; the veil holds their scattered light,
// already weighted by opacity, and their transmission in alpha.
@group(2) @binding(4) var cover: texture_2d<f32>;

fn hazeDensity(p: vec2f) -> f32 {
    let floorLine = 423.0;
    let ground = look.fogShape.x * exp(-max(0.0, floorLine + 24.0 - p.y) / max(look.fogShape.y, 1.0));
    let shelf = look.fogShape.z * exp(-max(0.0, p.y - world.view.y) / 95.0);
    let flow = p * look.fogMotion.z + look.fogMotion.xy * look.frame.x;
    let swirl = mix(1.0, 0.45 + 1.1 * drift(flow), look.fogMotion.w);
    return (look.fog.w + ground + shelf) * swirl;
}

const smokeAlbedo = vec3f(0.23, 0.22, 0.21);
const dropletAlbedo = vec3f(0.44, 0.48, 0.52);

fn smokeDepth(p: vec2f) -> f32 {
    let q = clamp(p / vec2f(960.0, 540.0), vec2f(0.0), vec2f(1.0));
    return max(0.0, textureSampleLevel(smokeField, ink, q, 0.0).z) * 0.87;
}

fn localMedia(p: vec2f, lamps: vec3f) -> vec4f {
    let smoke = smokeDepth(p);
    let droplets = airDensity(p);
    let depth = smoke + droplets;
    if depth < 0.0005 { return vec4f(0.0, 0.0, 0.0, 1.0); }
    let albedo = (smokeAlbedo * smoke + dropletAlbedo * droplets) / depth;
    let transmission = exp(-depth);
    // Lit by the same house light as the cards around it, plus the lamps.
    let received = ambientAt(p) + lamps * 0.5;
    return vec4f(albedo * received * (1.0 - transmission), transmission);
}

fn coverAt(p: vec2f) -> f32 {
    let uv = p / vec2f(960.0, 540.0);
    if any(uv < vec2f(0.0)) || any(uv > vec2f(1.0)) { return 0.0; }
    return textureSampleLevel(cover, ink, uv, 1.0).r;
}

// Transmission of the air column from p toward lamp i through the cards.
// The march stops short of the fitting, which is itself painted on a card.
fn shaftVisibility(p: vec2f, i: u32, jitter: f32) -> f32 {
    let lamp = world.lights[i];
    let toward = lamp.xy - p;
    let distance = length(toward);
    let clearance = 14.0 + max(world.apertures[i].x, world.apertures[i].y) * 0.5;
    let reach = min(distance - clearance, look.shafts.z);
    if reach <= 4.0 { return 1.0; }
    let step = toward / distance * (reach / 12.0);
    var seen = 1.0;
    for (var k = 0u; k < 12u; k++) {
        seen *= 1.0 - 0.92 * coverAt(p + step * (f32(k) + jitter));
    }
    return seen;
}

fn shadowedLamp(i: u32) -> bool {
    let picked = look.shaftLights;
    let n = f32(i);
    return n == picked.x || n == picked.y || n == picked.z || n == picked.w;
}

// The light every lamp sends into the air at p.
fn lampsOnAir(p: vec2f, jitter: f32) -> vec3f {
    var light = vec3f(0.0);
    for (var i = 0u; i < sources(); i++) {
        let energy = illumination(p, i);
        if energy < 0.002 { continue; }
        var seen = 0.62;
        if shadowedLamp(i) { seen = shaftVisibility(p, i, jitter); }
        light += lampColour(i) * energy * seen;
    }
    return light;
}

struct Air {
    @location(0) haze: vec4f,
    @location(1) veil: vec4f,
}

@fragment
fn atmosphereFragment(input: Vertex) -> Air {
    let p = stagePoint(input.uv);
    let jitter = gradientNoise(input.position.xy + look.frame.y * 5.588238);
    let lamps = lampsOnAir(p, jitter);
    return Air(vec4f(look.fog.rgb + lamps * look.shafts.x, hazeDensity(p)), localMedia(p, lamps));
}
