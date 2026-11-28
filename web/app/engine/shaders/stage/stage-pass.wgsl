// The lit paper stage in linear radiance. Alpha carries the coverage of the
// working cutout plane so later passes can tell card from backcloth.
@group(2) @binding(0) var occluder: texture_2d<f32>;

// Fibre of the board under the paint, fixed to the stage so that a card
// sliding past keeps the grain of the house it stands in.
fn fibre(p: vec2f) -> vec3f {
    let q = p / 172.0;
    let texel = 1.0 / vec2f(textureDimensions(paper));
    let h = textureSampleLevel(paper, weave, q, 0.0).r;
    let hx = textureSampleLevel(paper, weave, q + vec2f(texel.x, 0.0), 0.0).r;
    let hy = textureSampleLevel(paper, weave, q + vec2f(0.0, texel.y), 0.0).r;
    return vec3f(h - hx, h - hy, h);
}

// Soft ambient shadow of the cards on whatever stands behind them.
fn standOff(p: vec2f, cover: f32) -> f32 {
    if look.paper.z <= 0.0 || cover > 0.998 { return 1.0; }
    let uv = (p + vec2f(0.0, look.paper.w)) / vec2f(960.0, 540.0);
    let blocked = textureSampleLevel(occluder, ink, uv, 2.0).r;
    return 1.0 - look.paper.z * blocked * (1.0 - cover);
}

fn cardNormal(p: vec2f, alpha: f32, edge: vec2f, grain: vec3f) -> vec3f {
    if alpha < 0.04 { return vec3f(0.0, 0.0, 1.0); }
    return normalize(vec3f(edge * 2.4 + grain.xy * look.paper.y * 6.0, 1.0));
}

fn directLight(p: vec2f, normal: vec3f, alpha: f32, body: f32, timber: vec4f) -> vec3f {
    var direct = vec3f(0.0);
    for (var i = 0u; i < sources(); i++) {
        direct += lightResponse(p, i, normal, alpha, body, timber);
    }
    return direct;
}

fn litStage(p: vec2f) -> vec4f {
    let actorAlpha = castAlpha(p);
    let grain = fibre(p);
    let edge = cutEdge(p);
    // Paint on board: the fibre lifts and sinks the pigment, the cut edge is inked.
    let inked = smoothstep(0.08, 0.7, length(edge)) * actorAlpha;
    let board = mix(1.0, 0.9 + 0.2 * grain.z, look.paper.x * mix(0.35, 1.0, actorAlpha));
    let albedo = strata(p) * board * (1.0 - look.paper.y * 0.55 * inked);
    var normal = cardNormal(p, actorAlpha, edge, grain);
    var timber = vec4f(0.,0.,1.,0.);
    if actorAlpha < .998 { timber = backFace(p); }
    var body = 0.0;
    if actorAlpha > .002 {
        let cloth = costumeSample(p);
        normal = dressedNormal(p, cloth, normal);
        body = cloth.a;
    }
    let shell = castShell(p, actorAlpha, body);
    normal = mix(normal, shell.xyz, shell.w);
    var bronze = vec3f(0.0);
    var halo = vec3f(0.0);
    for (var i = 0u; i < sources(); i++) {
        if shell.w > 0. { bronze += shellReflection(p, shell.xyz, albedo, i); }
        halo += sourceHalo(p, i);
    }
    let direct = directLight(p, normal, actorAlpha, body, timber);
    let radiance = srgbLinear(albedo) * (ambientAt(p) * standOff(p, actorAlpha) + direct) + halo + bronze*shell.w;
    let colour = linearSrgb(emission(p, radiance, actorAlpha));
    return vec4f(srgbLinear(stageVeil(p, colour, actorAlpha)), actorAlpha);
}

@fragment
fn stageFragment(input: Vertex) -> @location(0) vec4f {
    return litStage(stagePoint(input.uv));
}
