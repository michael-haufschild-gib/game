use super::{LEFT, LOWER, RIGHT, UPPER, xy};
use crate::core::props::Point;

const APERTURE: f32 = 36.;
pub(super) const APRON: f32 = 398.;

#[derive(Clone, Copy)]
pub(super) struct Flight {
    pub(super) y: f32,
    pub(super) slope: f32,
}
impl Flight {
    pub(super) const fn still(y: f32) -> Self {
        Self { y, slope: 0. }
    }

    // Integrate the local vane force across the actual intersected span.
    // slope is vertical velocity per unit of the steady horizontal current.
    pub(super) fn carry(&mut self, from: f32, to: f32, vane: Point) {
        let entry = from.min(vane.x + APERTURE / 2.);
        let exit = to.max(vane.x - APERTURE / 2.);
        let contact = (entry - exit).max(0.);
        let arrival = self.y + self.slope * (from - entry).max(0.);
        let immersed = ((48. - (arrival - vane.y).abs()) / 9.).clamp(0., 1.);
        let impulse = (0.80 * lift(vane) * immersed * contact / APERTURE).min(0.80 - self.slope);
        let drift = self.slope * (from - to);
        // A cloth caught below the apron in an older performance stays
        // in that pocket until the operator pays it back into the wind.
        let floor = APRON.max(self.y);
        self.y = (self.y + drift + impulse * ((exit - to).max(0.) + contact / 2.)).min(floor);
        self.slope += impulse;
        if self.y == floor {
            self.slope = 0.;
        }
    }
}

pub(super) fn lift(vane: Point) -> f32 {
    (1. - (vane.y - UPPER).abs() / 39.).clamp(0., 1.)
}

pub(super) fn across(distance: f32) -> f32 {
    RIGHT - (RIGHT - LEFT) * distance
}

pub(super) fn outward(distance: f32, launch: f32) -> Point {
    let crossing = (distance / 0.70).min(1.);
    let hoist = ((distance - 0.70) / 0.30).clamp(0., 1.);
    let pay_out = (crossing / 0.25).min(1.);
    let carried = launch + (LOWER - launch) * pay_out;
    xy(
        LEFT + (RIGHT - LEFT) * crossing,
        carried - 5. * (crossing * std::f32::consts::PI).sin() - (LOWER - UPPER) * hoist,
    )
}
