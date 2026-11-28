fn scatteredLight(p: vec2f,i:u32) -> vec3f {
    if world.lights[i].w < 0.001 { return vec3f(0.0); }
    return mix(vec3f(0.34,0.38,0.41),vec3f(0.51,0.38,0.24),flame(i))
        * illumination(p,i) * wallShadow(p,i);
}

fn dropletDepth(p: vec2f) -> f32 {
    let box=world.mistBounds;
    if any(p<box.xy) || any(p>box.zw) {return 0.;}
    var depth=0.;
    for(var i=0u;i<12u;i++){
        let cloud=world.mist[i];
        if cloud.z<=0. {break;}
        let q=(p-cloud.xy)/(cloud.z*vec2f(1.44,1.));
        let profile=max(0.,1.-dot(q,q));
        depth+=cloud.w*profile*profile*profile;
    }
    return depth;
}

fn scattering(p: vec2f, colour: vec3f) -> vec3f {
    let q = clamp(p / vec2f(960.0, 540.0), vec2f(0.0), vec2f(1.0));
    let air = textureSampleLevel(smokeField,ink,q,0.0);
    let water= dropletDepth(p);
    let opticalDepth = max(0.0,air.z)*0.87+water;
    if opticalDepth < 0.0005 { return colour; }
    let transmission = exp(-opticalDepth);
    var illuminationOfAir=vec3f(0.0);
    for(var i=0u;i<sources();i++){illuminationOfAir+=scatteredLight(p,i);}
    let medium=mix(vec3f(.23,.22,.21),vec3f(.44,.48,.52),water/opticalDepth);
    return colour*transmission + (medium+illuminationOfAir)*(1.0-transmission);
}

@fragment
fn fragment(input: Vertex) -> @location(0) vec4f {
    let p = world.view.xy + input.uv * world.view.zw;
    let edge = input.uv * (vec2f(1.0) - input.uv);
    let vignette = 0.80 + 0.20 * clamp(18.0 * edge.x * edge.y,0.0,1.0);
    let lit = scattering(p,litCanal(p));
    return vec4f(closeScenery(p,lit)*vignette,1.0);
}
