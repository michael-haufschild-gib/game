//! Beer–Lambert extinction on one straight ray. The two Gauss nodes integrate
//! a bilinear density exactly on each bilinear cell traversed by that ray.
use super::{
    LAMP, RIM,
    field::{Air, COLS, DX, DY, LEFT, TOP},
};
const EXTINCTION: f32 = 0.014;
#[derive(Clone)]
pub(super) struct Reading {
    pub(super) upstream: [f32; COLS],
    pub(super) endpoint: f32,
    pub(super) received: f32,
    pub(super) transmittance: f32,
    pub(super) aperture: f32,
    pub(super) spot: f32,
}
fn section(air: &Air, a: f32, b: f32, slope: f32) -> f32 {
    let sample = |x: f32| air.at(x, LAMP.y + (x - LAMP.x) * slope);
    let mid = (a + b) * 0.5;
    let width = (b - a) * 0.5;
    let off = width * 0.577_350_26;
    width * (sample(mid - off) + sample(mid + off))
}
fn column(air: &Air, a: f32, b: f32, slope: f32) -> f32 {
    if slope == 0.0 {
        return section(air, a, b, slope);
    }
    let y = LAMP.y + (a - LAMP.x) * slope;
    let k = (y - TOP) / DY;
    // Each column spans at most 6.4 vertical units, less than one 20-unit row.
    let next = if slope >= 0.0 {
        k.floor() + 1.0
    } else {
        k.ceil() - 1.0
    };
    let cross = a + (TOP + next * DY - y) / slope;
    if a < cross && cross < b {
        section(air, a, cross, slope) + section(air, cross, b, slope)
    } else {
        section(air, a, b, slope)
    }
}
impl Reading {
    pub(super) fn through(air: &Air, aim: f32) -> Self {
        let slope = aim.tan();
        let endpoint = LAMP.y + (RIM.x - LAMP.x) * slope;
        let distance = (1.0 + slope * slope).sqrt();
        let mut depth = 0.0;
        let mut from = LAMP.x;
        let upstream = std::array::from_fn(|i| {
            let to = (LEFT + DX * i as f32).clamp(LAMP.x, RIM.x);
            if to > from {
                depth += column(air, from, to, slope) * distance * EXTINCTION;
            }
            from = to;
            (-depth).exp()
        });
        let transmittance = upstream[COLS - 1];
        let (aperture, spot) = super::perforation::through(aim);
        Self {
            upstream,
            endpoint,
            transmittance,
            received: aperture * transmittance,
            aperture,
            spot,
        }
    }
}
