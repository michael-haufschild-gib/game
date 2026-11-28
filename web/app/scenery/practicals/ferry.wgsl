// Test each painted brass lip only over the segment between the wick and
// this receiver. Rays above the finite crown still reach the high muslin.
fn ferryRay(d:vec2f,tip:f32) -> f32 {
    if abs(d.y-tip-world.ferryHood.y*d.x)>1.+world.ferryHood.z*d.x {return 0.;}
    let slope=(d.y-tip)/d.x;
    for(var j=0u;j<4u;j++){
        let b=world.ferryBlades[j];
        if d.x>b.x {
            let near=tip+b.x*slope;
            let far=tip+min(b.z,d.x)*slope;
            if min(near,far)<b.w && max(near,far)>b.y {return 0.;}
        }
    }
    return 1.;
}
fn throughFerry(d:vec2f) -> f32 {
    if d.x<=0. {return 0.;}
    let v=world.ferryHood.w;
    return .25*ferryRay(d,-v)+.50*ferryRay(d,0.)+.25*ferryRay(d,v);
}
fn ferryOptics(p: vec2f, i: u32) -> f32 {
    if f32(i + 1u) != world.ferryHood.x { return -1.0; }
    return throughFerry(p - world.lights[i].xy);
}

// The ferry lantern is seen only through its blades: no bare halo.
fn ferryHalo(i: u32) -> f32 {
    return select(1.0, 0.0, f32(i + 1u) == world.ferryHood.x);
}
