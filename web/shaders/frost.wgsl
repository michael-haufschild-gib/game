// The exposed ice and the ripples in the canal have different surfaces.
// These fixed facets refract the wall and the people embedded behind them.
fn frostCoverage(q: vec2f) -> f32 {
    let ridge=.095+.050*sin(q.x*12.7)+.024*sin(q.x*32.3);
    let bottom=.955-.042*abs(sin(q.x*14.8+1.));
    let ends=smoothstep(0.,.095,q.x)*(1.-smoothstep(.913,1.,q.x));
    return ends*smoothstep(ridge,ridge+.095,q.y)*(1.-smoothstep(bottom-.084,bottom,q.y));
}
fn frostField(x: f32) -> f32 {
    let c=world.iceLoad.xyz;
    return mix(mix(c.x,c.y,smoothstep(.12,.49,x)),c.z,smoothstep(.5,.89,x));
}
fn facets(q: vec2f,tilt: f32) -> vec3f {
    let grains=vec2f(q.x*8.6+q.y*3.7,q.y*7.3-q.x*3.4);
    let plane=floor(grains);
    let direction=vec2f(sin(dot(plane,vec2f(7.15,3.22))),cos(dot(plane,vec2f(3.18,9.68))));
    let fine=abs(fract(grains)-.5);
    let seam=smoothstep(.451,.493,max(fine.x,fine.y));
    return vec3f(direction*.39+vec2f(tilt*1.4,.13),seam);
}
fn iceHighlight(p: vec2f,n: vec3f,polish: f32) -> vec3f {
    var glint=vec3f(0.);
    for(var i=0u;i<sources();i++){
        let lamp=world.lights[i];
        let halfway=normalize(normalize(vec3f(lamp.xy-p,80.))+vec3f(0.,0.,1.));
        let reflection=pow(clamp(dot(halfway,n),0.,1.),mix(24.,72.,polish));
        let tint=mix(vec3f(.90,.96,1.),vec3f(1.,.76,.49),flame(i));
        glint+=tint*reflection*illumination(p,i)*.095;
    }
    return glint;
}
fn throughFrost(p: vec2f,original: vec3f) -> vec3f {
    let bounds=world.iceLens;
    if bounds.z<1. {return original;}
    let q=(p-bounds.xy)/bounds.zw;
    if any(q<=vec2f(0.)) || any(q>=vec2f(1.)) {return original;}
    let coverage=frostCoverage(q);
    if coverage<.002 {return original;}
    let frost=frostField(q.x);
    let surface=facets(q,world.iceLoad.w);
    let n=normalize(vec3f(surface.xy*(.25+.75*frost),1.));
    let ray=refract(vec3f(0.,0.,-1.),n,1./1.31);
    let thickness=(4.+frost*12.)*(.65+.35*q.y);
    let exitPoint=p+ray.xy*thickness/max(.3,-ray.z);
    let under=rearOver(exitPoint,plateAt(exitPoint));
    let attenuation=exp(-vec3f(.012,.006,.003)*thickness);
    let buried=under*attenuation;
    let crystals=vec3f(.51,.59,.62)*(.10+surface.z*.10)*frost;
    let polished=buried+crystals+iceHighlight(p,n,1.-frost);
    return mix(original,polished,coverage);
}
