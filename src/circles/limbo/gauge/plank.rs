//! A counterweighted timber leaves its catch when the glass, water and shelf
//! agree. It stops against the timber edge and can be lifted back into its catch.
use crate::core::props::Point;

pub(crate) const PIVOT: Point = Point::new(699.0, 342.5);
const LENGTH: f32 = 38.0;
const STOWED: f32 = -1.31;

pub(crate) fn tip(angle: f32) -> Point {
    Point::new(
        PIVOT.x - LENGTH * angle.cos(),
        PIVOT.y + LENGTH * angle.sin(),
    )
}
fn rest(shelf: f32) -> f32 {
    ((shelf - 6.0 - PIVOT.y) / LENGTH).clamp(-0.9, 0.99).asin()
}

pub(super) struct Plank {
    pub(super) angle: f32,
    velocity: f32,
}
impl Default for Plank {
    fn default() -> Self {
        Self {
            angle: STOWED,
            velocity: 0.0,
        }
    }
}
impl Plank {
    pub(super) fn restored(open: bool, shelf: f32) -> Self {
        Self {
            angle: if open { rest(shelf) } else { STOWED },
            velocity: 0.0,
        }
    }
    pub(super) fn seated(&self, shelf: f32) -> bool {
        (self.angle - rest(shelf)).abs() < 0.008 && self.velocity.abs() < 0.07
    }
    pub(super) fn tick(&mut self, dt: f32, open: bool, shelf: f32) {
        let stop = rest(shelf);
        let torque = if open {
            22.0 * self.angle.cos()
        } else {
            32.0 * (STOWED - self.angle)
        };
        self.velocity += (torque - self.velocity * 3.8) * dt;
        self.angle += self.velocity * dt;
        if self.angle >= stop || self.angle <= STOWED {
            self.angle = self.angle.clamp(STOWED, stop);
            self.velocity = 0.0;
        }
    }
}
