// Paper scenery sits behind the actor/prop plane. For each point on the wall,
// intersect the ray from a finite-area practical light with that cutout plane.
// An opaque hand, boot, rope or hinged prop therefore casts its own silhouette.
fn castAlpha(p: vec2f) -> f32 {
    let uv = p / vec2f(960.0, 540.0);
    if any(uv < vec2f(0)) || any(uv > vec2f(1)) {
        return 0.0;
    }
    return textureSampleLevel(company, ink, uv, 0.0).a;
}

fn distantAlpha(p: vec2f) -> f32 {
    let uv=p/vec2f(960.,540.);
    if any(uv<vec2f(0.)) || any(uv>vec2f(1.)){return 0.;}
    return textureSampleLevel(upstage,ink,uv,0.).a;
}

fn distantShadow(p: vec2f,light: vec4f) -> f32 {
    if world.riverState.z<.5 {return 1.;}
    let contact=distantAlpha(p);
    if contact>.998 {return 1.;}
    let ray=mix(p,light.xy,.065);
    let blocked=(distantAlpha(ray)+distantAlpha(ray+vec2f(.8,0.)))*.5;
    return 1.-.63*blocked*(1.-contact);
}

fn backFace(p: vec2f) -> vec4f {
    if withinPanel(p){return joineryFace(p);}
    if world.riverState.z<.5{return vec4f(0.,0.,1.,0.);}
    let coverage=distantAlpha(p);
    if coverage<.03{return vec4f(0.,0.,1.,0.);}
    let leaf=shutterFace(p,coverage);
    if leaf.w>0. {return leaf;}
    let d=vec2f(1.1,0.);
    let cut=vec2f(distantAlpha(p-d)-distantAlpha(p+d),distantAlpha(p-d.yx)-distantAlpha(p+d.yx));
    return vec4f(normalize(vec3f(cut*1.85,1.)),coverage);
}

fn wallShadow(p: vec2f, i:u32) -> f32 {
    let light=world.lights[i];
    let plane = mix(p, light.xy, 0.19);
    let penumbra = vec2f(.85) + world.apertures[i].xy * .19;
    let reach = vec2f(penumbra.x, 0.0);
    let tall = vec2f(0.,penumbra.y);
    let blocked = castAlpha(plane) * 0.4
        + (castAlpha(plane + reach) + castAlpha(plane - reach)
        + castAlpha(plane + tall) + castAlpha(plane - tall)) * 0.15;
    return (1.0 - 0.86 * blocked)*foreShadow(p,light)*distantShadow(p,light);
}

fn srgbLinear(colour: vec3f) -> vec3f {
    return pow(max(colour, vec3f(0.0)), vec3f(2.2));
}

fn ragNormal(p: vec2f, alpha: f32) -> vec3f {
    if alpha < 0.04 { return vec3f(0.0, 0.0, 1.0); }
    let d = vec2f(1.25, 0.0);
    let edge = vec2f(castAlpha(p-d)-castAlpha(p+d), castAlpha(p-d.yx)-castAlpha(p+d.yx));
    return normalize(vec3f(edge * 2.4, 1.0));
}

fn performerAlpha(p: vec2f) -> f32 {
    let uv=p/vec2f(960.0,540.0);
    if any(uv<vec2f(0)) || any(uv>vec2f(1)){ return 0.0; }
    return textureSampleLevel(performers,ink,uv,0.0).a;
}

fn shadowOnRig(p: vec2f,i:u32) -> f32 {
    let light=world.lights[i];
    let projected=mix(p,light.xy,0.085);
    let penumbra=vec2f(.75+world.apertures[i].x*.085,0.);
    let blocked=performerAlpha(projected)*.5
        +.25*(performerAlpha(projected+penumbra)+performerAlpha(projected-penumbra));
    return 1.0-.77*blocked;
}

fn lightResponse(p: vec2f, index:u32, normal: vec3f, alpha: f32, body: f32, timber: vec4f) -> vec3f {
    let light=world.lights[index];
    let fuel=flame(index);
    if light.w < 0.001 { return vec3f(0); }
    let direction = normalize(vec3f(light.xy - p, 103.0));
    let diffuse = max(0.0, dot(normal, direction));
    var wall=1.0;
    var surface=0.26+1.25*diffuse;
    if alpha<.998 {
        let side=.34+1.37*max(0.,dot(timber.xyz,direction));
        wall=wallShadow(p,index)*mix(1.,side,timber.w);
    }
    if alpha>.002 && body<.998 { surface*=mix(shadowOnRig(p,index),1.0,body); }
    if body>.002 {surface*=mix(1.,curtainLight(p,light,index),body);}
    let incident = illumination(p,index) * mix(wall, surface, alpha);
    let chroma = mix(vec3f(0.97, 1.03, 1.04), vec3f(1.66, 1.08, 0.53), fuel);
    return incident * chroma;
}

fn sourceHalo(p: vec2f,i:u32) -> vec3f {
    if f32(i+1u)==world.ferryHood.x {return vec3f(0.);}
    let lamp=world.lights[i];
    let size=world.apertures[i].xy;
    let colour = mix(vec3f(0.024, 0.029, 0.040), vec3f(0.081, 0.032, 0.008), flame(i));
    let point=length((p-lamp.xy)/(vec2f(12.)+size*.38));
    return colour*exp(-point)*lamp.w/(1.+max(size.x,size.y)*.024);
}

fn litStage(p: vec2f) -> vec3f {
    let albedo = strata(p);
    let actorAlpha = castAlpha(p);
    var normal = ragNormal(p, actorAlpha);
    var timber=vec4f(0.,0.,1.,0.);
    if actorAlpha<.998 {timber=backFace(p);}
    var body=0.0;
    if actorAlpha>.002 {
        let cloth=costumeSample(p);
        normal=dressedNormal(p,cloth,normal);
        body=cloth.a;
    }
    let shell=casting(p,actorAlpha,body);
    normal=mix(normal,shell.xyz,shell.w);
    var direct=vec3f(0.0);
    var bronze=vec3f(0.0);
    var halo=vec3f(0.0);
    for(var i=0u;i<sources();i++){
        direct+=lightResponse(p,i,normal,actorAlpha,body,timber);
        if shell.w>0. {bronze+=patinaReflection(p,shell.xyz,albedo,i);}
        halo+=sourceHalo(p,i);
    }
    let day = mix(world.material.z,world.material.w,smoothstep(890.0,1010.0,p.x+world.atmosphere.z));
    let ambient = mix(vec3f(0.44,0.47,0.51), vec3f(0.89,0.91,0.92), day);
    let radiance = srgbLinear(albedo) * (ambient + direct) + halo + bronze*shell.w;
    let colour=pow(max(outgoingFire(p,radiance,actorAlpha),vec3f(0)),vec3f(1.0/2.2));
    return chapelHaze(p,colour,actorAlpha);
}
