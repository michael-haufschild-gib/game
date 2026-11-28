fn wingU(u: f32) -> f32 {
    let lap=0.019;
    if u<0.08 { return clamp(0.08*(u+lap)/(0.08+lap),0.001,0.08); }
    if u>0.92 { return clamp(0.92+0.08*(u-0.92)/(0.08+lap),0.92,0.999); }
    return u;
}

fn recessAt(p: vec2f) -> vec4f {
    if world.riverState.w<.5 || any(p<vec2f(0.)) || any(p>vec2f(960.,540.)){return vec4f(0.);}
    return textureSampleLevel(recessedPaint,ink,p/vec2f(960.,540.),0.);
}

// Both adjoining backcloths, blended across their painted lap. Alpha holds
// the plate's depth: 1 at the stage lip, 0 for the farthest painted distance.
fn plateSample(p: vec2f) -> vec4f {
    let u = (p.x + world.atmosphere.z) / 960.0;
    let sy = clamp(p.y / 540.0, 0.001, 0.999);
    let lap = 0.019;
    let lod = world.sampling.x;
    let near = textureSampleLevel(scenery, ink, vec2f(wingU(u), sy), lod);
    let far = textureSampleLevel(adjoining, ink, vec2f(wingU(u-1.0), sy), lod);
    return mix(near, far, smoothstep(1.0-lap, 1.0+lap, u));
}

fn plateAt(p: vec2f) -> vec3f {
    let plate = plateSample(p);
    let seam = smoothstep(-5.0, 10.0, p.y) * (1.0 - smoothstep(538.0, 560.0, p.y));
    let opening=recessAt(p);
    return mix(vec3f(0.065, 0.048, 0.038),mix(plate.rgb,opening.rgb,opening.a),seam);
}

fn plateDepth(p: vec2f) -> f32 {
    return plateSample(p).a;
}

fn terrainAt(x: f32) -> vec4f {
    return world.relief[u32(clamp(x/7.5,0.0,127.0))];
}

// Light leaving an opening is a band as wide as the opening. A window sees
// a broad sky, so the band's edges soften with distance (at least as fast
// as an 18% spread) and the band fades in over the opening's own size
// instead of starting on a line.
fn beamAt(p: vec2f,i:u32) -> f32 {
    let optics=lampOptics(p,i);
    if optics>=0. {return optics;}
    let size=world.apertures[i];
    if size.w==0. {return 1.;}
    let d=p-world.lights[i].xy;
    let axis=normalize(vec2f(size.z,1.))*sign(size.w);
    let along=dot(d,axis);
    let across=abs(dot(d,vec2f(axis.y,-axis.x)));
    let halfWidth=dot(size.xy,abs(axis.yx));
    let fringe=4.+0.35*halfWidth+max(0.,along)*max(abs(size.w),0.18);
    let band=1.-smoothstep(halfWidth-0.4*fringe,halfWidth+0.8*fringe,across);
    let mouth=smoothstep(-0.6*halfWidth-4.,halfWidth+4.,along);
    return .32+.80*band*mouth;
}

// The house light everything receives before any lamp: night fill, or the
// open daylight beyond the last stage.
fn ambientAt(p: vec2f) -> vec3f {
    let day = mix(world.material.z,world.material.w,smoothstep(890.0,1010.0,p.x+world.atmosphere.z));
    return mix(vec3f(0.44,0.47,0.51)*look.ambient.rgb, vec3f(0.89,0.91,0.92), day);
}

fn illumination(p: vec2f,i:u32) -> f32 {
    let light=world.lights[i];
    let delta = (p - light.xy) / light.z;
    let falloff = 1.0 / (1.0 + dot(delta, delta) * 3.0);
    return light.w * falloff * beamAt(p,i);
}

fn flame(i: u32) -> f32 {
    return world.flames[i/4u][i%4u];
}

fn sources() -> u32 {
    return min(u32(world.origin.y),16u);
}

fn lampColour(i: u32) -> vec3f {
    return mix(vec3f(0.97, 1.03, 1.04), vec3f(1.66, 1.08, 0.53), flame(i));
}
