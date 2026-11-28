// The far bank is registered once behind four fixed arches. A rainstone
// strikes the rear water at its world coordinate even as a nearby pier
// overtakes the bank in the moving camera.
const wetBank = array<f32,9>(117.,115.8,117.,119.9,124.,127.2,130.,133.8,130.1);
const farQuay = array<f32,9>(115.,103.,99.,99.6,98.,99.5,101.,107.,121.);
fn pathHeight(u:f32,marks:array<f32,9>) -> f32 {
    let segment=clamp(u*8.,0.,7.999);
    let i=u32(segment);
    return mix(marks[i],marks[i+1u],fract(segment));
}

fn wetCourtyard(p:vec2f,base:vec3f) -> vec3f {
    let bay=world.rainBank;
    if bay.z<=0. || world.riverState.y<.5 {return base;}
    let q=p-bay.xy;
    if any(q<vec2f(0.)) || any(q>bay.zw) {return base;}
    let cover=recessAt(p).a;
    if cover<.01 {return base;}
    let u=q.x/bay.z;
    let far=pathHeight(u,farQuay);
    let bed=pathHeight(u,wetBank);
    let band=smoothstep(far,far+.9,q.y)*(1.-smoothstep(bed-.65,bed,q.y));
    if band<.001 {return base;}
    let depth=clamp((q.y-100.4)/max(.5,bed-100.4),0.,1.);
    let xz=vec2f(13710.+q.x-world.origin.x+world.riverState.x,depth*149.);
    let height=riverLevel(xz);
    let normal=vec2f(riverLevel(xz+vec2f(4.,0.))-riverLevel(xz-vec2f(4.,0.)),
        riverLevel(xz+vec2f(0.,3.))-riverLevel(xz-vec2f(0.,3.)))/vec2f(8.,6.);
    let slope=normal*(11.+depth*11.);
    let mirror=recessAt(vec2f(p.x,bay.y+far-(q.y-far)*1.23)+slope);
    let source=recessAt(p+slope*.25+vec2f(0.,height*.38));
    let bent=mix(base,source.rgb,source.a*.78);
    let surface=mix(bent,mirror.rgb*vec3f(.83,.89,.85),mirror.a*(.41-.18*depth));
    return mix(base,surface+vec3f(.65,.68,.64)*clamp(-normal.y*.32,-.08,.11),band*cover);
}
