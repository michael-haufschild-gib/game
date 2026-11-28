//! A light counterweight brings the sump hook back to its hanging place.
//! The return continues from the hand's release position.
use super::HOOK;
use crate::core::props::Point;

pub(super) struct Cord {
    pub(super) end: Point,
    velocity: Point,
}

impl Default for Cord {
    fn default() -> Self {
        Self {
            end: HOOK,
            velocity: Point::new(0.0, 0.0),
        }
    }
}

impl Cord {
    pub(super) fn let_go(&mut self, at: Point) {
        self.end = at;
        self.velocity = Point::new(0.0, 0.0);
    }

    pub(super) fn tick(&mut self, dt: f32) {
        let advance = |x: &mut f32, v: &mut f32, home: f32| {
            *v += (18.0 * (home - *x) - 8.0 * *v) * dt;
            *x += *v * dt;
        };
        advance(&mut self.end.x, &mut self.velocity.x, HOOK.x);
        advance(&mut self.end.y, &mut self.velocity.y, HOOK.y);
    }
}
