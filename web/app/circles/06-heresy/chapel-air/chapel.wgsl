// The field and the optical thickness along the hood axis come from the same
// native cabinet. Concentrations outside its open collars fall to zero.
fn chapelCell(i:vec2i) -> f32 {
    if any(i<vec2i(0)) || any(i>=vec2i(18,10)) {return 0.;}
    let n=u32(i.y*18+i.x);
    return world.chapelAir[n/4u][n%4u];
}
fn chapelDensity(p:vec2f) -> f32 {
    let mesh=(p-vec2f(world.chapel.x+315.,211.))/vec2f(24.,20.);
    if any(mesh<=vec2f(-1.)) || any(mesh>=vec2f(18.,10.)){return 0.;}
    let i=vec2i(floor(mesh));
    let f=fract(mesh);
    return mix(mix(chapelCell(i),chapelCell(i+vec2i(1,0)),f.x),
        mix(chapelCell(i+vec2i(0,1)),chapelCell(i+vec2i(1,1)),f.x),f.y);
}
fn chapelRay(col:u32) -> f32 {return world.chapelTransmission[col/4u][col%4u];}
fn hoodTransmission(x:f32) -> f32 {
    if x<=0. {return 1.;}
    if x>=324. {return chapelRay(17u);}
    let k=u32((x+16.)/24.);
    let lo=max(0.,f32(k)*24.-16.);
    let hi=min(324.,f32(k+1u)*24.-16.);
    return mix(chapelRay(k),chapelRay(k+1u),(x-lo)/(hi-lo));
}
fn throughHood(delta:vec2f) -> f32 {
    if delta.x<0. {return 0.;}
    let beyond=delta.x-291.;
    let slope=world.chapel.y;
    let sec=sqrt(1.+slope*slope);
    var centre=delta.x*slope;
    var radius=sec*(3.4+max(0.,delta.x*sec-42.)*.005585);
    var gain=1.;
    if beyond>0. {
        gain=world.chapelTransmission[4].z;
        if gain<=0. {return 0.;}
        let vx=(42.-3.4/.005585)/sec;
        let vy=vx*slope;
        centre=vy+(delta.x-vx)*(world.chapelTransmission[4].w-319.-vy)/(324.-vx);
        radius=2.4+beyond*.005585;
    }
    let edge=1.-smoothstep(.78,1.2,abs(delta.y-centre)/radius);
    return edge*hoodTransmission(delta.x)*gain;
}
fn chapelShaft(p:vec2f,h:u32) -> f32 {
    let opening=world.lights[h];
    let ray=p-opening.xy;
    let axis=normalize(vec2f(world.apertures[h].z,1.));
    let along=dot(ray,axis);
    let side=abs(dot(ray,vec2f(axis.y,-axis.x)));
    let spread=4.8+max(0.,along)*.17;
    let chute=(1.-smoothstep(.20,1.55,side/spread))*smoothstep(-.5,7.,along);
    return chute*exp(-max(0.,along)/194.)*(1.-smoothstep(355.,416.,p.y));
}
fn chapelHaze(p:vec2f,colour:vec3f,cover:f32) -> vec3f {
    if world.chapel.z+world.chapel.w<.5 || cover>.998{return colour;}
    let x=p.x-world.chapel.x;
    if x<145. || x>807. || p.y<136. || p.y>417. {return colour;}
    var sky=0.;
    var wall=0.;
    if world.chapel.w>.5 {
        let h=u32(world.chapel.w)-1u;
        sky=chapelShaft(p,h);
        if sky>.0004 {wall=wallShadow(p,h);}
    }
    let fog=chapelDensity(p);
    let depth=(1.-cover)*(.73*fog+.64*sky);
    if depth<.0004 {return colour;}
    var glow=vec3f(.258,.236,.207);
    for(var i=0u;i<sources();i++){
        let energy=illumination(p,i);
        if energy>.004 {
            let shade=wallShadow(p,i);
            glow+=mix(vec3f(.39,.43,.49),vec3f(.65,.47,.27),flame(i))*energy*shade;
        }
    }
    glow+=vec3f(.34,.27,.18)*sky*wall;
    return mix(colour,glow,1.-exp(-depth));
}
// The reading hood shapes only its own lamp; every other lamp falls through.
fn hoodOptics(p: vec2f, i: u32) -> f32 {
    if f32(i + 1u) != world.chapel.z { return -1.0; }
    return throughHood(p - world.lights[i].xy);
}
