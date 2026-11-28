// Gas emits on the far side of the iron. Its screened film is stored in
// linear-addressed tiles; the texture carries straight sRGB and coverage.
fn outgoingFire(p:vec2f, incident:vec3f, cover:f32) -> vec3f {
    if cover>.998 {return incident;}
    for(var i=0u;i<2u;i++){
        let mouth=world.fireMouths[i];
        if mouth.z==0. {continue;}
        let tile=world.fireTiles[i];
        let d=p-mouth.xy;
        let fit=vec2f(d.x,d.y-d.x*tile.w)*mouth.zw;
        if any(fit<vec2f(0.)) || any(fit>=vec2f(1.)) {continue;}
        let uv=vec2f(tile.x+fit.x*tile.y,fit.y*tile.z);
        let gas=textureSampleLevel(fireFilm,ink,uv,0.);
        if gas.a<=.001 {return incident;}
        var opening=1.-cover;
        if world.riverState.z>.5 {opening*=1.-distantAlpha(p);}
        return mix(incident,srgbLinear(gas.rgb),gas.a*opening);
    }
    return incident;
}
