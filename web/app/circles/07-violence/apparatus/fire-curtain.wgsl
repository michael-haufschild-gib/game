// A gallery lantern is upstage of the iron, the actors downstage. Intersect
// the segment to the wick at the iron's depth in its own moving coordinates.
fn ironAt(p: vec2f,i: u32) -> vec2f {
    let hem=world.ironPose[2u*i];
    let spin=world.ironPose[2u*i+1u].xy;
    let d=p-hem.xy;
    return vec2f(dot(d,spin)*hem.z,dot(d,vec2f(-spin.y,spin.x)));
}
fn ironPoint(i:u32) -> vec2f {
    let v=world.ironHull[i/2u];
    return select(v.xy,v.zw,(i%2u)==1u);
}
fn ironCover(p:vec2f,i:u32,soft:f32)->f32 {
    let q=ironAt(p,i);
    if abs(q.x)>55. || q.y< -132. || q.y>7. {return 0.;}
    var squared=10000.;
    var inside=false;
    var a=ironPoint(7u);
    for(var j=0u;j<8u;j++){
        let b=ironPoint(j);
        let d=b-a;
        let nearest=a+d*clamp(dot(q-a,d)/dot(d,d),0.,1.);
        let delta=q-nearest;
        squared=min(squared,dot(delta,delta));
        if ((a.y>q.y)!=(b.y>q.y)) {
            if q.x<a.x+(q.y-a.y)*d.x/d.y {inside=!inside;}
        }
        a=b;
    }
    var cover=smoothstep(-soft,soft,select(-1.,1.,inside)*sqrt(squared));
    for(var j=0u;j<3u;j++){
        let eye=world.ironPorts[j];
        let rim=(length((q-eye.xy)/eye.zw)-1.)*min(eye.z,eye.w);
        cover*=smoothstep(-soft,soft,rim);
    }
    return cover;
}
fn curtainLight(p:vec2f,lamp:vec4f,index:u32)->f32 {
    let t=world.ironRays[index/4u][index%4u];
    if t==0. || world.ironPose[0].w==0. {return 1.;}
    let ray=mix(p,lamp.xy,t);
    let soft=.65+length(p-lamp.xy)*.0018;
    var opacity=ironCover(ray,0u,soft);
    if world.ironPose[2].w>0. {opacity=max(opacity,ironCover(ray,1u,soft));}
    return 1.-opacity;
}