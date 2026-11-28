// Radius of the cast shell, surveyed from the original face-on bronze cut.
// Between the crown and flare the engraved waist is almost cylindrical.
fn foundryRadius(y: f32) -> f32 {
    let shoulder=10.+12.*smoothstep(30.,46.,y);
    let skirt=21.9+.0074*pow(max(0.,y-44.),2.);
    return mix(shoulder,skirt,smoothstep(43.,48.,y));
}
fn casting(p: vec2f,alpha: f32,body: f32) -> vec4f {
    let axle=world.bellPose;
    if dot(axle.zw,axle.zw)<.5 || alpha<.01 || body>.99 {return vec4f(0.,0.,1.,0.);}
    let d=p-axle.xy;
    if any(abs(d)>vec2f(126.)){return vec4f(0.,0.,1.,0.);}
    let axis=axle.zw;
    let q=vec2f(dot(d,axis)+.8,dot(d,vec2f(-axis.y,axis.x)));
    if q.y<30. || q.y>94. {return vec4f(0.,0.,1.,0.);}
    let r=foundryRadius(q.y);
    let s=q.x/r;
    if abs(s)>=1. {return vec4f(0.,0.,1.,0.);}
    let z=sqrt(1.-s*s);
    // The near rim is seen as an ellipse. Leave the dark interior and the
    // independently swinging tongue below its upper curve to their own cut.
    let lip=94.-8.*z;
    let slope=(foundryRadius(q.y+.5)-foundryRadius(q.y-.5));
    let meridian=vec2f(s,-slope);
    let rotated=vec2f(dot(meridian,vec2f(axis.x,-axis.y)),dot(meridian,axis.yx));
    let mask=alpha*(1.-body)*smoothstep(0.,1.,r-abs(q.x))
        *(1.-smoothstep(lip-1.,lip+.35,q.y))*smoothstep(30.,35.,q.y);
    return vec4f(normalize(vec3f(rotated,z)),mask);
}
fn patinaReflection(p: vec2f,n: vec3f,albedo: vec3f,i:u32) -> vec3f {
    let lamp=world.lights[i];
    let l=normalize(vec3f(lamp.xy-p,103.));
    let h=normalize(l+vec3f(0.,0.,1.));
    let nl=max(0.,dot(n,l));
    if nl<.001 {return vec3f(0.);}
    let nv=max(.035,n.z);
    let nh=max(0.,dot(n,h));
    // The original casting is dark even in exposed metal. Read varnish and
    // raised ornaments from its ink before the practical illuminates them.
    let bright=smoothstep(.065,.49,dot(albedo,vec3f(.30,.57,.13)));
    let a2=mix(.29,.105,bright);
    let denominator=1.+(a2-1.)*nh*nh;
    let distribution=a2/(3.14159*denominator*denominator);
    let geometry=2.*nv/(nv+sqrt(a2+(1.-a2)*nv*nv))
        *2.*nl/(nl+sqrt(a2+(1.-a2)*nl*nl));
    let f0=mix(vec3f(.18,.12,.078),vec3f(.78,.52,.275),bright);
    let fresnel=f0+(1.-f0)*pow(1.-max(0.,h.z),5.);
    let tint=mix(vec3f(.93,1.,1.02),vec3f(1.,.78,.52),flame(i));
    return tint*fresnel*distribution*geometry/(4.*nv)*illumination(p,i)*shadowOnRig(p,i);
}
