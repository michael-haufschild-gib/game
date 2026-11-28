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
    if servicePanel(p){return panelFace(p);}
    if world.riverState.z<.5{return vec4f(0.,0.,1.,0.);}
    let coverage=distantAlpha(p);
    if coverage<.03{return vec4f(0.,0.,1.,0.);}
    let leaf=rearLeaf(p,coverage);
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

// Alpha gradient of the cutout plane: the cut edge of the card.
fn cutEdge(p: vec2f) -> vec2f {
    let d = vec2f(1.25, 0.0);
    return vec2f(castAlpha(p-d)-castAlpha(p+d), castAlpha(p-d.yx)-castAlpha(p+d.yx));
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

// Lamps whose light no longer reaches this point skip every shadow tap.
fn lightResponse(p: vec2f, index:u32, normal: vec3f, alpha: f32, body: f32, timber: vec4f) -> vec3f {
    let light=world.lights[index];
    if light.w < 0.001 { return vec3f(0); }
    let energy = illumination(p,index);
    if energy < 0.0008 { return vec3f(0); }
    let direction = normalize(vec3f(light.xy - p, 103.0));
    let diffuse = max(0.0, dot(normal, direction));
    var wall=1.0;
    var surface=0.26+1.25*diffuse;
    if alpha<.998 {
        let side=.34+1.37*max(0.,dot(timber.xyz,direction));
        wall=wallShadow(p,index)*mix(1.,side,timber.w);
    }
    if alpha>.002 && body<.998 { surface*=mix(shadowOnRig(p,index),1.0,body); }
    if body>.002 {surface*=mix(1.,lampOcclusion(p,light,index),body);}
    return energy * mix(wall, surface, alpha) * lampColour(index);
}

fn sourceHalo(p: vec2f,i:u32) -> vec3f {
    let lamp=world.lights[i];
    let size=world.apertures[i].xy;
    let colour = mix(vec3f(0.024, 0.029, 0.040), vec3f(0.081, 0.032, 0.008), flame(i));
    let point=length((p-lamp.xy)/(vec2f(12.)+size*.38));
    return colour*exp(-point)*lamp.w/(1.+max(size.x,size.y)*.024)*lampHalo(i);
}
