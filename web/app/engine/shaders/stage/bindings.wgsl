// Group 0 carries the frame: the World block (generated from the engine's
// uniform layout plus every registered effect), the look of the circle in
// view, and two samplers. Group 1 holds the painted stage surfaces.
@group(0) @binding(0) var<uniform> world: World;
@group(0) @binding(1) var ink: sampler;
@group(0) @binding(2) var<uniform> look: Look;
@group(0) @binding(3) var weave: sampler;

@group(1) @binding(0) var scenery: texture_2d<f32>;
@group(1) @binding(1) var company: texture_2d<f32>;
@group(1) @binding(2) var adjoining: texture_2d<f32>;
@group(1) @binding(3) var smokeField: texture_2d<f32>;
@group(1) @binding(4) var flypieces: texture_2d<f32>;
@group(1) @binding(5) var performers: texture_2d<f32>;
@group(1) @binding(6) var upstage: texture_2d<f32>;
@group(1) @binding(7) var riverMask: texture_2d<f32>;
@group(1) @binding(8) var fireFilm: texture_2d<f32>;
@group(1) @binding(9) var recessedPaint: texture_2d<f32>;
// r: the working canal surface, g: the rear reach (128 x 24 cells each).
@group(1) @binding(10) var heights: texture_2d<f32>;
@group(1) @binding(11) var paper: texture_2d<f32>;

struct Vertex {
    @builtin(position) position: vec4f,
    @location(0) uv: vec2f,
}

@vertex
fn vertex(@builtin(vertex_index) id: u32) -> Vertex {
    let p = vec2f(f32((id << 1u) & 2u), f32(id & 2u));
    return Vertex(vec4f(p * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0), 0.0, 1.0), p);
}

fn stagePoint(uv: vec2f) -> vec2f {
    return world.view.xy + uv * world.view.zw;
}

fn srgbLinear(colour: vec3f) -> vec3f {
    return pow(max(colour, vec3f(0.0)), vec3f(2.2));
}

fn linearSrgb(colour: vec3f) -> vec3f {
    return pow(max(colour, vec3f(0.0)), vec3f(1.0 / 2.2));
}
