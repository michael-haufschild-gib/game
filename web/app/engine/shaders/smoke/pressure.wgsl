@group(0) @binding(0) var<storage, read> field: array<vec4f>;
@group(0) @binding(1) var<storage, read> oldP: array<vec2f>;
@group(0) @binding(2) var<storage, read_write> newP: array<vec2f>;
@group(0) @binding(3) var<storage, read_write> projected: array<vec4f>;
@group(0) @binding(4) var output: texture_storage_2d<rgba16float, write>;

fn index(p: vec2i) -> u32 {
    let c = clamp(p, vec2i(0), vec2i(95, 53));
    return u32(c.y * 96 + c.x);
}

@compute @workgroup_size(8, 6)
fn divergence(@builtin(global_invocation_id) id: vec3u) {
    let p = vec2i(id.xy);
    let dx = field[index(p + vec2i(1,0))].x - field[index(p - vec2i(1,0))].x;
    let dy = field[index(p + vec2i(0,1))].y - field[index(p - vec2i(0,1))].y;
    newP[index(p)] = vec2f(0.0, 0.5 * (dx + dy));
}

@compute @workgroup_size(8, 6)
fn relax(@builtin(global_invocation_id) id: vec3u) {
    let p = vec2i(id.xy);
    let dx = oldP[index(p + vec2i(1,0))].x + oldP[index(p - vec2i(1,0))].x;
    let dy = oldP[index(p + vec2i(0,1))].x + oldP[index(p - vec2i(0,1))].x;
    let div = oldP[index(p)].y;
    newP[index(p)] = vec2f((dx + dy - div) * 0.25, div);
}

@compute @workgroup_size(8, 6)
fn correct(@builtin(global_invocation_id) id: vec3u) {
    let p = vec2i(id.xy);
    let dx = oldP[index(p + vec2i(1,0))].x - oldP[index(p - vec2i(1,0))].x;
    let dy = oldP[index(p + vec2i(0,1))].x - oldP[index(p - vec2i(0,1))].x;
    let value = field[index(p)];
    let solved = vec4f(value.xy - 0.5 * vec2f(dx, dy), value.zw);
    projected[index(p)] = solved;
    textureStore(output, p, solved);
}
