struct Vertex {
    @builtin(position) position: vec4f,
    @location(0) uv: vec2f,
}

@vertex
fn vertex(@builtin(vertex_index) id: u32) -> Vertex {
    let p = vec2f(f32((id << 1u) & 2u), f32(id & 2u));
    return Vertex(vec4f(p * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0), 0.0, 1.0), p);
}
