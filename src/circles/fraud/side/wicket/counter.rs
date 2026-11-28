//! Each eye pulls the opposite end of a beam. In the alley the stool needs
//! to sit under the extended cloth. Indoors the stool is a prop for the desk.
use crate::core::props::Point;
pub(super) const OUTER: Point = Point::new(116., 363.);
pub(super) const INNER: Point = Point::new(230., 359.);
#[derive(Clone, Copy, PartialEq)]
pub(super) struct Counter {
    pub(super) eye: u8,
    pub(super) haul: f32,
    pub(super) stool: f32,
    pub(super) lean: f32,
    pub(super) rate: f32,
    pub(super) palm: bool,
    pub(super) route: u8,
    pub(super) walk: f32,
    pub(super) clerk: f32,
}
impl Counter {
    pub(super) const fn bare() -> Self {
        Self {
            eye: 0,
            haul: 0.5,
            stool: 159.,
            lean: 0.,
            rate: 0.,
            palm: false,
            route: 0,
            walk: 0.,
            clerk: 275.,
        }
    }
    pub(super) fn fasten(&mut self, at: Point) {
        self.eye = [OUTER, INNER]
            .iter()
            .position(|s| at.distance(*s) < 15.)
            .map_or(0, |i| i as u8 + 1);
        self.palm = false;
    }
    pub(super) fn placement(self) -> u8 {
        if self.eye == 1 && self.lean < -0.72 && (self.stool - 105.).abs() <= 10. {
            return 1;
        }
        if self.eye == 2 && self.lean > 0.72 && (self.stool - 220.).abs() <= 10. {
            return 2;
        }
        0
    }
    pub(super) fn try_rest(&mut self) {
        self.palm = self.placement() != 0;
        if !self.palm && self.eye == 2 {
            self.rate = -1.65;
        }
    }
    pub(super) fn try_caller(&mut self) {
        if self.palm && self.route == 0 && (self.clerk - self.stool).abs() < 2. {
            self.route = self.placement();
        }
    }
    pub(super) fn advance(&mut self, dt: f32) {
        let chair = if self.palm { self.stool } else { 275. };
        self.clerk += (chair - self.clerk).clamp(-148. * dt, 148. * dt);
        if self.route > 0 {
            self.walk = (self.walk + dt * 0.152).min(1.);
            return;
        }
        let target = match self.eye {
            1 => -(2. * self.haul - 1.).max(0.),
            2 => (1. - 2. * self.haul).max(0.),
            _ => 0.,
        };
        let force = 36. * (target - self.lean) - 10.5 * self.rate;
        self.rate += force * dt;
        self.lean = (self.lean + self.rate * dt).clamp(-1., 1.);
        if (self.lean - target).abs() < 0.0005 && self.rate.abs() < 0.003 {
            self.lean = target;
            self.rate = 0.;
        }
    }
}
