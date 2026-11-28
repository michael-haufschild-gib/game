// Breath and condensation hanging in cold rooms, as optical depth of the air.
fn dropletDepth(p: vec2f) -> f32 {
    let box=world.mistBounds;
    if any(p<box.xy) || any(p>box.zw) {return 0.;}
    var depth=0.;
    for(var i=0u;i<12u;i++){
        let cloud=world.mist[i];
        if cloud.z<=0. {break;}
        let q=(p-cloud.xy)/(cloud.z*vec2f(1.44,1.));
        // Breath tears into wisps rather than holding a round edge.
        let torn=.2+1.6*drift(q*2.6+cloud.xy*.031);
        let profile=max(0.,1.-dot(q,q)*mix(1.,1.6,torn*.5));
        // A breath is a thin veil: even where puffs overlap, most of the light
        // behind it comes through.
        depth+=.15*cloud.w*torn*profile*profile*profile;
    }
    return depth;
}

