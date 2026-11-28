mod play;
use super::kitchen::{Kitchen, scalar};
use crate::core::checkpoint::unit;
use crate::core::props::{Point, Prop};
use crate::core::rig::{Grip, nearest};

const REST: [f32; 3] = [299., 446., 593.];
const HOLES: [f32; 3] = [348., 495., 642.];
const TABLE_Y: f32 = 337.;
const CENTRE: f32 = 495.;

pub(super) struct Table {
    boards: [f32; 3],
    basins: [f32; 3],
    level: [f32; 3],
    lamp: f32,
    tilt: f32,
    printed: bool,
}

impl Default for Table {
    fn default() -> Self {
        Self {
            boards: REST,
            basins: [294., 434., 587.],
            level: [0.; 3],
            lamp: 301.,
            tilt: 0.,
            printed: false,
        }
    }
}

impl Table {
    fn x(&self, i: usize, g: &Grip) -> f32 {
        let old = if i < 3 {
            self.boards[i]
        } else {
            self.basins[i - 3]
        };
        g.at(i as u32).map_or(old, |p| p.x.clamp(269., 708.))
    }
    fn angle(&self, g: &Grip) -> f32 {
        g.at(7).map_or(self.tilt, |p| {
            ((p.y - TABLE_Y) / (704. - CENTRE))
                .atan()
                .clamp(-0.16, 0.23)
        })
    }
    fn height(&self, x: f32, g: &Grip) -> f32 {
        TABLE_Y + (x - CENTRE) * self.angle(g).tan()
    }
    fn stream(&self, i: usize, g: &Grip) -> Point {
        let x = HOLES[i];
        let slope = self.angle(g).max(0.);
        let v = (2. * 180. * (x - 260.) * slope).sqrt();
        let fall = (2. * (403. - self.height(x, g)).max(0.) / 180.).sqrt();
        // Most longitudinal velocity is lost through the narrow table aperture.
        Point::new(x + 0.21 * v * fall, 403.)
    }
    fn flows(&self, g: &Grip) -> [f32; 3] {
        let tilt = self.angle(g).max(0.);
        let supply = (tilt * 15.).clamp(0., 1.);
        let capture = (1. - ((tilt - 0.083) / 0.13).abs()).clamp(0., 1.);
        let mut remaining = supply;
        std::array::from_fn(|i| {
            let cover = (0..3)
                .map(|board| (1. - (self.x(board, g) - HOLES[i]).abs() / 17.).max(0.))
                .fold(0., f32::max);
            let flow = f32::min(remaining, 0.35) * capture * cover;
            remaining -= flow;
            flow
        })
    }
    fn arranged(&self, g: &Grip) -> bool {
        (0..3).all(|i| {
            self.flows(g)[i] > 0.08
                && (0..3).any(|b| {
                    self.level[b] > 0.65 && (self.x(b + 3, g) - self.stream(i, g).x).abs() < 21.
                })
        })
    }
}

fn crowded(positions: &[f32; 3]) -> bool {
    positions
        .iter()
        .enumerate()
        .any(|(i, x)| positions[..i].iter().any(|other| (x - other).abs() < 29.0))
}

fn place(positions: &mut [f32; 3], i: usize, x: f32) {
    let mut changed = *positions;
    changed[i] = x.clamp(269.0, 708.0);
    if !crowded(&changed) {
        *positions = changed;
    }
}
