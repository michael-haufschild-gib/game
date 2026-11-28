// Moving joint ink carries its dressed height in red, its registered interior
// in green and the same cut-paper coverage used to cast its shadow in alpha.
fn costumeSample(p: vec2f) -> vec4f {
    let uv=p/vec2f(960.,540.);
    if any(uv<vec2f(0.)) || any(uv>vec2f(1.)){return vec4f(0.);}
    return textureSampleLevel(performers,ink,uv,0.);
}
fn costumeHeight(p: vec2f,centre: f32) -> f32 {
    let near=costumeSample(p);
    return mix(centre,near.r,smoothstep(.015,.28,near.g*near.a));
}
fn dressedNormal(p: vec2f,material: vec4f,paper: vec3f) -> vec3f {
    let weight=material.g*material.a;
    if weight<.004 {return paper;}
    let step=vec2f(.75,0.);
    let relief=vec2f(costumeHeight(p-step,material.r)-costumeHeight(p+step,material.r),
        costumeHeight(p-step.yx,material.r)-costumeHeight(p+step.yx,material.r));
    let normal=normalize(vec3f(relief*(8./1.5),1.));
    return normalize(mix(paper,normal,weight));
}
