// The upper, middle and lower leaves share their drum and have axes 108
// stage units apart. Only visible paper at the projected height takes this
// normal. A ray through the open gap continues into the courtyard.
fn shutterFace(p: vec2f,coverage: f32) -> vec4f {
    let spindle=world.streetDrum;
    let x=p.x-spindle.x;
    if spindle.w<.5 || coverage<.02 || x< -212. || x>226. || p.y<76. || p.y>400. {
        return vec4f(0.,0.,1.,0.);
    }
    let section=clamp(floor((p.y-76.)/108.),0.,2.);
    let dy=p.y-(130.+108.*section);
    let side=spindle.y;
    let half=53.575*abs(side);
    if abs(dy)>half {return vec4f(0.,0.,1.,0.);}
    let n=vec3f(0.,-spindle.z*sign(side),abs(side));
    return vec4f(n,coverage);
}
