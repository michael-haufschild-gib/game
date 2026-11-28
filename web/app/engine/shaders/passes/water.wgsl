// The working canal and its pools, composited over the lit stage. A ray
// leaving the surface reads the stage already lit this frame instead of
// lighting the reflected wall a second time.
@group(2) @binding(2) var lit: texture_2d<f32>;

fn heightAt(cell: vec2u) -> f32 {
    return textureLoad(heights, vec2u(min(cell.x, 127u), min(cell.y, 23u)), 0).r;
}

fn elevation(xz: vec2f) -> f32 {
    let local = vec2f(xz.x + world.atmosphere.w, xz.y);
    if local.x < 0.0 || local.x > 960.0 {return 0.0;}
    let grid = clamp(local / vec2f(7.5, 6.25) - 0.5, vec2f(0.0), vec2f(127.0, 23.0));
    let cell = vec2u(grid);
    let f = fract(grid);
    let row0 = mix(heightAt(cell), heightAt(cell + vec2u(1, 0)), f.x);
    let row1 = mix(heightAt(cell + vec2u(0, 1)), heightAt(cell + vec2u(1, 1)), f.x);
    return mix(row0, row1, f.y);
}

fn normalAt(xz: vec2f) -> vec2f {
    let dx = elevation(xz + vec2f(4, 0)) - elevation(xz - vec2f(4, 0));
    let dz = elevation(xz + vec2f(0, 3)) - elevation(xz - vec2f(0, 3));
    return vec2f(dx * 0.125, dz / 6.0);
}

// The stage as lit this frame. Above the frame the reflection fades to
// the dim painted wall, which is what an unseen part of the house shows.
fn litAt(p: vec2f) -> vec3f {
    let uv = (p - world.view.xy) / world.view.zw;
    let seen = textureSampleLevel(lit, ink, clamp(uv, vec2f(0.001), vec2f(0.999)), 0.0).rgb;
    let outside = max(0.0, world.view.y - p.y) + max(0.0, abs(uv.x - 0.5) - 0.5) * world.view.z;
    let unseen = srgbLinear(plateAt(p)) * 0.3 * look.ambient.rgb;
    return mix(seen, unseen, smoothstep(0.0, 36.0, outside));
}

fn waterGlint(ray: vec2f, contact: vec2f, depth: f32, slope: f32, i: u32) -> vec3f {
    let lamp = world.lights[i];
    let pointWidth = vec2f(13. + depth * .23, 160. + depth * .5);
    let size = world.apertures[i].xy;
    let spread = sqrt(pointWidth * pointWidth + size * size / 3.);
    let delta = (ray - lamp.xy) / spread;
    let highlight = exp(-dot(delta, delta)) * clamp(0.095 - slope, 0.0, 0.34) * lamp.w * pointWidth.x / spread.x;
    let colour = srgbLinear(mix(vec3f(0.40, 0.48, 0.54), vec3f(0.62, 0.36, 0.12), flame(i)));
    return colour * highlight * beamAt(contact, i) * look.waterLook.z;
}

fn reflection(p: vec2f, level: f32) -> vec3f {
    let depth = max(0.0, p.y - level);
    let xz = vec2f(p.x, depth * 2.0);
    let slope = normalAt(xz);
    let height = elevation(xz);
    let ray = vec2f(p.x, level - depth * 1.65) + slope * (110.0 + depth);
    // Rougher with distance from the surface: two taps spread along the slope.
    let spread = vec2f(slope.y * 9.0 + 1.0, 0.0) * look.waterLook.y * (1.0 + depth * 0.04);
    let aim = ray + vec2f(0, height * 2.0);
    let reflected = 0.5 * (litAt(aim - spread) + litAt(aim + spread));
    let fresnel = mix(0.83, 0.45, smoothstep(0.0, 100.0, depth + slope.y * 85.0)) * look.waterLook.x;
    let silt = look.water.rgb * (1.0 + 0.5 * cos(p.x * 0.037));
    let body = mix(silt, reflected * vec3f(0.81, 0.70, 0.55), fresnel);
    var sunpath = vec3f(0.0);
    let contact = vec2f(p.x, level + elevation(vec2f(p.x, 0.)) - height);
    for (var i = 0u; i < sources(); i++) { sunpath += waterGlint(ray, contact, depth, slope.y, i); }
    return body + sunpath;
}

fn pooled(p: vec2f, level: f32, behind: vec3f) -> vec3f {
    let depth = max(0.0, p.y - level);
    let n = normalAt(vec2f(p.x, depth * 2.0));
    let murk = exp(-depth * 0.009 * (1.0 + look.water.w));
    let transmitted = litAt(p + n * (28.0 + depth)) * vec3f(0.40, 0.56, 0.52);
    return mix(behind, mix(look.water.rgb, transmitted, look.waterLook.w), 0.69 * murk);
}

fn litCanal(p: vec2f, solid: vec4f) -> vec3f {
    if p.x > world.origin.z && p.x < world.origin.w { return solid.rgb; }
    let ground = terrainAt(p.x);
    let inPool = ground.w == 4.0 && p.y < ground.x;
    let level = select(world.atmosphere.y, ground.y, inPool) - elevation(vec2f(p.x, 0));
    let shore = smoothstep(level - 0.75, level + 0.75, p.y);
    let wet = select(world.material.x, world.material.y, p.x + world.atmosphere.z > 960.0);
    if shore * max(wet, select(0.0, 1.0, inPool)) < 0.001 { return solid.rgb; }
    let behind = reflection(p, level);
    if inPool { return mix(solid.rgb, pooled(p, level, behind), shore); }
    let crossing = mix(behind, solid.rgb, castAlpha(p));
    return mix(solid.rgb, crossing, shore);
}

@fragment
fn waterFragment(input: Vertex) -> @location(0) vec4f {
    let solid = textureSampleLevel(lit, ink, input.uv, 0.0);
    return vec4f(litCanal(stagePoint(input.uv), solid), solid.a);
}
