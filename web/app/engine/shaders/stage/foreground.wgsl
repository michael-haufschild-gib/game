fn nearestPiece(p: vec2f) -> vec4f {
    for(var i=0u;i<3u;i++){
        let bounds=world.nearBounds[i];
        if bounds.z <= 0.0 { break; }
        let q=(p-bounds.xy)/bounds.zw;
        if all(q>=vec2f(0.0)) && all(q<=vec2f(1.0)) {
            let piece=world.nearInk[i];
            let id=u32(piece.x);
            let flipped=vec2f(select(q.x,1.0-q.x,piece.y>0.5),q.y);
            let tile=vec2f(f32(id%4u),f32(id/4u))*vec2f(256.0,192.0);
            let uv=(tile+vec2f(0.5)+flipped*vec2f(255.0,191.0))/vec2f(1024.0,576.0);
            return textureSampleLevel(flypieces,ink,uv,0.0);
        }
    }
    return vec4f(0.0);
}

fn foreShadow(p: vec2f,light: vec4f) -> f32 {
    let onFly=mix(p,light.xy,0.39);
    if onFly.y>215.0 { return 1.0; }
    let broad=vec2f(2.5,1.0);
    let cover=nearestPiece(onFly).a*.5+(nearestPiece(onFly-broad).a+nearestPiece(onFly+broad).a)*.25;
    return 1.0-0.74*cover;
}

fn grazing(p: vec2f,i:u32,normal: vec3f) -> vec3f {
    let direction=normalize(vec3f(world.lights[i].xy-p,-87));
    let edge=max(0.0,dot(normal,direction));
    return illumination(p,i)*edge*mix(vec3f(1.05,1.07,1.12),vec3f(1.68,1.13,0.81),flame(i));
}

fn closeScenery(p: vec2f,distant: vec3f) -> vec3f {
    let paint=nearestPiece(p);
    if paint.a<0.001 { return distant; }
    let d=vec2f(1.35,0.0);
    let relief=vec2f(nearestPiece(p-d).a-nearestPiece(p+d).a,nearestPiece(p-d.yx).a-nearestPiece(p+d.yx).a);
    let normal=normalize(vec3f(2.4*relief,1.0));
    var illuminationOfCard=vec3f(0.0);
    for(var i=0u;i<sources();i++){ illuminationOfCard+=grazing(p,i,normal); }
    let daylight=mix(world.material.z,world.material.w,smoothstep(890.0,1010.0,p.x+world.atmosphere.z));
    let fill=mix(vec3f(0.29,0.29,0.30),vec3f(0.66,0.70,0.71),daylight);
    // Linear radiance: the haze and grade passes treat it like the stage.
    let reflected=srgbLinear(paint.rgb)*(fill*look.ambient.rgb+illuminationOfCard);
    return mix(distant,reflected,paint.a);
}
