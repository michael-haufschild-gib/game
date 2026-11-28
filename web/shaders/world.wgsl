struct World {
    view: vec4f,
    atmosphere: vec4f,
    lights: array<vec4f,16>,
    flames: array<vec4f,4>,
    material: vec4f,
    surface: array<vec4f, 768>,
    relief: array<vec4f, 128>,
    origin: vec4f,
    nearBounds: array<vec4f,3>,
    nearInk: array<vec4f,3>,
    riverState: vec4f,
    river: array<vec4f,768>,
    servicePanel: vec4f,
    iceLens: vec4f,
    iceLoad: vec4f,
    bellPose: vec4f,
    streetDrum: vec4f,
    ironPose: array<vec4f,4>,
    ironHull: array<vec4f,4>,
    ironPorts: array<vec4f,3>,
    ironRays: array<vec4f,4>,
    apertures: array<vec4f,16>,
    fireMouths: array<vec4f,2>,
    fireTiles: array<vec4f,2>,
    rainBank: vec4f,
    mistBounds: vec4f,
    mist: array<vec4f,12>,
    chapel: vec4f,
    chapelAir: array<vec4f,45>,
    chapelTransmission: array<vec4f,5>,
    ferryHood: vec4f,
    ferryBlades: array<vec4f,4>,
}

@group(0) @binding(0) var<uniform> world: World;
@group(0) @binding(1) var ink: sampler;
@group(0) @binding(2) var scenery: texture_2d<f32>;
@group(0) @binding(3) var company: texture_2d<f32>;
@group(0) @binding(4) var adjoining: texture_2d<f32>;
@group(0) @binding(5) var smokeField: texture_2d<f32>;
@group(0) @binding(6) var flypieces: texture_2d<f32>;
@group(0) @binding(7) var performers: texture_2d<f32>;
@group(0) @binding(8) var upstage: texture_2d<f32>;
@group(0) @binding(9) var riverMask: texture_2d<f32>;
@group(0) @binding(11) var fireFilm: texture_2d<f32>;
@group(0) @binding(10) var recessedPaint: texture_2d<f32>;

struct Vertex {
    @builtin(position) position: vec4f,
    @location(0) uv: vec2f,
}

@vertex
fn vertex(@builtin(vertex_index) id: u32) -> Vertex {
    let p = vec2f(f32((id << 1u) & 2u), f32(id & 2u));
    return Vertex(vec4f(p * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0), 0.0, 1.0), p);
}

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

fn plateAt(p: vec2f) -> vec3f {
    let u = (p.x + world.atmosphere.z) / 960.0;
    let sy = clamp(p.y / 540.0, 0.001, 0.999);
    let lap = 0.019;
    let near = textureSampleLevel(scenery, ink, vec2f(wingU(u), sy), 0.0);
    let far = textureSampleLevel(adjoining, ink, vec2f(wingU(u-1.0), sy), 0.0);
    let plate = mix(near, far, smoothstep(1.0-lap, 1.0+lap, u));
    let seam = smoothstep(-5.0, 10.0, p.y) * (1.0 - smoothstep(538.0, 560.0, p.y));
    let opening=recessAt(p);
    return mix(vec3f(0.065, 0.048, 0.038),mix(plate.rgb,opening.rgb,opening.a),seam);
}

fn terrainAt(x: f32) -> vec4f {
    return world.relief[u32(clamp(x/7.5,0.0,127.0))];
}

// Test each painted brass lip only over the segment between the wick and
// this receiver. Rays above the finite crown still reach the high muslin.
fn ferryRay(d:vec2f,tip:f32) -> f32 {
    if abs(d.y-tip-world.ferryHood.y*d.x)>1.+world.ferryHood.z*d.x {return 0.;}
    let slope=(d.y-tip)/d.x;
    for(var j=0u;j<4u;j++){
        let b=world.ferryBlades[j];
        if d.x>b.x {
            let near=tip+b.x*slope;
            let far=tip+min(b.z,d.x)*slope;
            if min(near,far)<b.w && max(near,far)>b.y {return 0.;}
        }
    }
    return 1.;
}
fn throughFerry(d:vec2f) -> f32 {
    if d.x<=0. {return 0.;}
    let v=world.ferryHood.w;
    return .25*ferryRay(d,-v)+.50*ferryRay(d,0.)+.25*ferryRay(d,v);
}
fn beamAt(p: vec2f,i:u32) -> f32 {
    if f32(i+1u)==world.chapel.z {return throughHood(p-world.lights[i].xy);}
    if f32(i+1u)==world.ferryHood.x {return throughFerry(p-world.lights[i].xy);}
    let size=world.apertures[i];
    if size.w==0. {return 1.;}
    let d=p-world.lights[i].xy;
    let axis=normalize(vec2f(size.z,1.))*sign(size.w);
    let along=dot(d,axis);
    let across=abs(dot(d,vec2f(axis.y,-axis.x)));
    let halfWidth=dot(size.xy,abs(axis.yx));
    let fringe=3.+max(0.,along)*abs(size.w);
    let transmission=(1.-smoothstep(halfWidth,halfWidth+fringe,across))*smoothstep(-fringe,fringe,along);
    return .32+.80*transmission;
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
