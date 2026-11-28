//! Physical overlap of the scorched hole and the light emerging from the hood.
//! Each straight edge of the beam cuts one nonoverlapping cap from the ellipse.
use super::{LAMP, RIM};
use std::f32::consts::PI;

const HOLE_X: f32 = 622.0;
const HOLE_Y: f32 = LAMP.y + (HOLE_X - LAMP.x) * (RIM.y - LAMP.y) / (RIM.x - LAMP.x);
const A: f32 = 1.8;
const B: f32 = 2.4;
const HOOD: f32 = 42.0;
const HALF: f32 = 3.4;
const FLARE: f32 = 0.005585; // tangent of the half-angle, 0.32 degrees

struct Cap {
    area: f32,
    mx: f32,
    my: f32,
}
fn cap(normal: [f32; 2], distance: f32) -> Cap {
    let [nx, ny] = normal;
    let radius = (A * nx).hypot(B * ny);
    let t = (distance / radius).clamp(-1.0, 1.0);
    let chord = (1.0 - t * t).sqrt();
    let area = (t.acos() - t * chord) / PI;
    let moment = (2.0 / (3.0 * PI)) * chord.powi(3) / radius;
    Cap {
        area,
        mx: moment * A * A * nx,
        my: moment * B * B * ny,
    }
}
pub(super) fn through(aim: f32) -> (f32, f32) {
    let (s, c) = aim.sin_cos();
    let (x, y) = (HOLE_X - LAMP.x, HOLE_Y - LAMP.y);
    let width = HALF + FLARE * (x * c + y * s - HOOD);
    let off = y * c - x * s;
    let upper = cap([-s - FLARE * c, c - FLARE * s], width - off);
    let lower = cap([s - FLARE * c, -c - FLARE * s], width + off);
    let open = (1.0 - upper.area - lower.area).clamp(0., 1.);
    if open < 0.000_01 {
        return (0.0, -1.0);
    }
    // Follow the ray through the illuminated footprint's area centroid.
    let px = HOLE_X - (upper.mx + lower.mx) / open;
    let py = HOLE_Y - (upper.my + lower.my) / open;
    let vertex = HOOD - HALF / FLARE;
    let vx = LAMP.x + c * vertex;
    let vy = LAMP.y + s * vertex;
    (open, py + (RIM.x - px) * (py - vy) / (px - vx))
}
