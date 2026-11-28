// The rear reach is an independent staggered height field. Surveyed apertures
// in each backcloth supply the perspective depth of the water at this pixel.
fn riverCell(i: vec2u) -> f32 {
    let at=min(i.y,23u)*128u+min(i.x,127u);
    return world.river[at/4u][at%4u];
}

fn riverLevel(xz: vec2f) -> f32 {
    if xz.x<0. || xz.x>960. {return 0.;}
    let grid=clamp(xz/vec2f(7.5,6.25)-.5,vec2f(0),vec2f(127,23));
    let cell=vec2u(grid);
    let t=fract(grid);
    let a=mix(riverCell(cell),riverCell(cell+vec2u(1,0)),t.x);
    let b=mix(riverCell(cell+vec2u(0,1)),riverCell(cell+vec2u(1,1)),t.x);
    return mix(a,b,t.y);
}

fn reachAt(p: vec2f) -> vec2f {
    let u=(p.x+world.atmosphere.z)/960.;
    let y=clamp(p.y/540.,0.,1.);
    let a=textureSampleLevel(riverMask,ink,vec2f(wingU(u)*.5,y),0.).rg;
    let b=textureSampleLevel(riverMask,ink,vec2f(.5+wingU(u-1.)*.5,y),0.).rg;
    return mix(a,b,smoothstep(.981,1.019,u));
}

fn backWater(p: vec2f,base: vec3f) -> vec3f {
    if world.riverState.y<.5 {return base;}
    let wet=reachAt(p);
    if wet.x<.01 {return base;}
    let xz=vec2f(p.x+world.riverState.x,wet.y*150.);
    let level=riverLevel(xz);
    let slope=vec2f(riverLevel(xz+vec2f(3,0))-riverLevel(xz-vec2f(3,0)),
        riverLevel(xz+vec2f(0,3))-riverLevel(xz-vec2f(0,3)))/6.;
    let perspective=mix(.45,1.,wet.y);
    let displaced=p+vec2f(slope.x*36.,(slope.y*46.+level*.42))*perspective;
    let sameWater=reachAt(displaced).x;
    let reflection=plateAt(displaced);
    // A changing surface bends the reflected wall and exposes a shallow
    // facet to incident light. At rest its painted reflection is unchanged.
    let glint=clamp(-slope.y*.45+abs(slope.x)*.10,-.12,.18);
    return mix(base,reflection+vec3f(.75,.71,.62)*glint,perspective*wet.x*sameWater);
}

fn rearOver(p: vec2f, backdrop: vec3f) -> vec3f {
    if world.riverState.z<.5 {return backdrop;}
    let uv=p/vec2f(960,540);
    if any(uv<vec2f(0)) || any(uv>vec2f(1)){return backdrop;}
    let players=textureSampleLevel(upstage,ink,uv,0.);
    return mix(backdrop,players.rgb,players.a);
}

fn liveBackdrop(p: vec2f) -> vec3f {
    let wall=wetCourtyard(p,backWater(p,plateAt(p)));
    return throughFrost(p,rearOver(p,wall));
}
fn foundation(p: vec2f) -> vec3f {
    let ground = terrainAt(p.x);
    if ground.x < 425.0 || p.y < 420.0 || p.y > ground.x+9.0 { return liveBackdrop(p); }
    let depth = (p.y-420.0)/(ground.x-420.0);
    let lip = plateAt(vec2f(p.x,422.0+p.y-ground.x));
    let stone = plateAt(vec2f(p.x,432.0+min(depth,1.0)*25.0));
    let reveal = smoothstep(0.0,1.0,depth);
    let wall = stone * (0.34+0.48*reveal) + vec3f(0.029,0.024,0.020);
    let bed=mix(wall,lip,smoothstep(ground.x-2.0,ground.x+1.0,p.y));
    if withinPanel(p) {return rearOver(p,bed);}
    let opening=recessAt(p);
    return rearOver(p,mix(bed,opening.rgb,opening.a));
}

fn strata(p: vec2f) -> vec3f {
    let uv = clamp(p / vec2f(960.0, 540.0), vec2f(0.001), vec2f(0.999));
    let painted = textureSampleLevel(company, ink, uv, 0.0);
    return mix(foundation(p), painted.rgb, painted.a);
}
