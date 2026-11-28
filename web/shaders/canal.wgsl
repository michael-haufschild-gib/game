fn heightAt(cell: vec2u) -> f32 {
    let index = min(cell.y, 23u) * 128u + min(cell.x, 127u);
    return world.surface[index / 4u][index % 4u];
}

fn elevation(xz: vec2f) -> f32 {
    let local = vec2f(xz.x + world.atmosphere.w, xz.y);
    if local.x < 0.0 || local.x > 960.0 {return 0.0;}
    let grid = clamp(local / vec2f(7.5, 6.25) - 0.5, vec2f(0.0), vec2f(127.0, 23.0));
    let cell = vec2u(grid);
    let f = fract(grid);
    let row0 = mix(heightAt(cell), heightAt(cell + vec2u(1, 0)), f.x);
    let row1 = mix(heightAt(cell + vec2u(0, 1)), heightAt(cell + vec2u(1, 1)), f.x);
    return mix(row0, row1, f.y);
}

fn normalAt(xz: vec2f) -> vec2f {
    let dx = elevation(xz + vec2f(4, 0)) - elevation(xz - vec2f(4, 0));
    let dz = elevation(xz + vec2f(0, 3)) - elevation(xz - vec2f(0, 3));
    return vec2f(dx * 0.125, dz / 6.0);
}

fn waterGlint(ray: vec2f, contact: vec2f, depth: f32, slope: f32,i:u32) -> vec3f {
    let lamp=world.lights[i];
    let pointWidth=vec2f(13.+depth*.23,160.+depth*.5);
    let size=world.apertures[i].xy;
    let spread=sqrt(pointWidth*pointWidth+size*size/3.);
    let delta=(ray-lamp.xy)/spread;
    let highlight = exp(-dot(delta,delta)) * clamp(0.095-slope,0.0,0.34) * lamp.w * pointWidth.x/spread.x;
    return mix(vec3f(0.40,0.48,0.54),vec3f(0.62,0.36,0.12),flame(i)) * highlight*beamAt(contact,i);
}

fn reflection(p: vec2f, level: f32) -> vec3f {
    let depth = max(0.0, p.y - level);
    let xz = vec2f(p.x, depth * 2.0);
    let slope = normalAt(xz);
    let height = elevation(xz);
    let ray = vec2f(p.x, level - depth * 1.65) + slope * (110.0 + depth);
    let reflected = litStage(ray + vec2f(0, height * 2.0));
    let fresnel = mix(0.83, 0.45, smoothstep(0.0, 100.0, depth + slope.y * 85.0));
    let silt = vec3f(0.063, 0.063, 0.050) + 0.03 * vec3f(0.7, 0.55, 0.4) * cos(p.x * 0.037);
    let water = mix(silt, reflected * vec3f(0.91, 0.85, 0.76), fresnel);
    var sunpath=vec3f(0.0);
    let contact=vec2f(p.x,level+elevation(vec2f(p.x,0.))-height);
    for(var i=0u;i<sources();i++){ sunpath+=waterGlint(ray,contact,depth,slope.y,i); }
    return water+sunpath;
}

fn litCanal(p: vec2f) -> vec3f {
    if p.x > world.origin.z && p.x < world.origin.w { return litStage(p); }
    let ground = terrainAt(p.x);
    let inPool = ground.w == 4.0 && p.y < ground.x;
    let level = select(world.atmosphere.y,ground.y,inPool) - elevation(vec2f(p.x, 0));
    let shore = smoothstep(level - 0.75, level + 0.75, p.y);
    let solid = litStage(p);
    let wet = select(world.material.x, world.material.y, p.x + world.atmosphere.z > 960.0);
    if shore * max(wet,select(0.0,1.0,inPool)) < 0.001 {
        return solid;
    }
    let behind = reflection(p, level);
    if inPool {
        let depth = max(0.0,p.y-level);
        let n = normalAt(vec2f(p.x,depth*2.0));
        let transmitted = litStage(p+n*(28.0+depth)) * vec3f(0.66,0.77,0.74);
        let water = mix(behind,transmitted,0.69*exp(-depth*0.009));
        return mix(solid,water,shore);
    }
    let fg = textureSampleLevel(company, ink, p / vec2f(960.0, 540.0), 0.0);
    let crossing = mix(behind, solid, fg.a);
    return mix(solid, crossing, shore);
}
