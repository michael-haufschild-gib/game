// Measured from the raised strips on the photographed service flat. A nail
// cap is domed. The broad faces of the timber and the dark paint stay flat.
const battens=array<f32,7>(124.,432.,864.,1067.,1408.,1776.,2024.);
const railCentres=array<f32,11>(180.,177.,175.,166.,181.,171.,177.,164.,174.,166.,167.);

fn closestBatten(x: f32) -> f32 {
    var nearest=x-battens[0];
    for(var i=1u;i<7u;i++){
        let d=x-battens[i];
        if abs(d)<abs(nearest){nearest=d;}
    }
    return nearest;
}

fn chamfer(offset: f32,halfWidth: f32,bevel: f32) -> f32 {
    let ridge=abs(abs(offset)-halfWidth)/bevel;
    return sign(offset)*(1.-smoothstep(.12,1.,ridge));
}

fn railCentre(x: f32) -> f32 {
    let t=clamp(x / 217.2,0.,9.999);
    let i=u32(t);
    return mix(railCentres[i],railCentres[i+1u],fract(t));
}

fn withinPanel(p: vec2f) -> bool {
    let box=world.servicePanel;
    return box.z>0. && all(p>=box.xy) && all(p<=box.xy+box.zw);
}

fn joineryFace(p: vec2f) -> vec4f {
    if !withinPanel(p){return vec4f(0.,0.,1.,0.);}
    let box=world.servicePanel;
    let uv=(p-box.xy)/box.zw;
    let q=uv*vec2f(2172.,724.);
    let x=closestBatten(q.x);
    let y=q.y-railCentre(q.x);
    let front=1.-smoothstep(11.,16.,abs(y));
    var bevel=vec2f(2.1*chamfer(x,11.4,4.2)*(1.-front),2.35*chamfer(y,11.3,4.5));
    let nail=vec2f(x,y)/3.2;
    let radius=length(nail);
    if radius<1. {bevel+=nail*(1.-smoothstep(.7,1.,radius))*1.6;}
    return vec4f(normalize(vec3f(bevel,1.)),distantAlpha(p));
}
