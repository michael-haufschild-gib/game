//! A walking body for a person bearing one end of the washing.
use super::{Actor, Mode, advance_body, field, resume, terrain};

pub(crate) struct Washer(Actor);

impl Washer {
    pub(crate) fn new(x: f32, limit: f32) -> Self {
        Self(Actor::new(x, limit))
    }
    pub(crate) fn walk(&mut self, goal: f32, limit: f32, dt: f32) {
        let body = &mut self.0;
        body.limit = limit.max(body.x);
        body.target = goal.min(body.limit);
        body.target_y = terrain::walking(body.target, f32::NEG_INFINITY).height(body.target);
        advance_body(body, dt);
    }
    pub(crate) fn rest(&mut self, limit: f32, dt: f32) {
        let body = &self.0;
        if body.mode == Mode::Idle {
            return;
        }
        // Finish putting the free foot onto the ledge before taking back a load.
        let mark = if matches!(body.mode, Mode::Hang | Mode::Climb) {
            body.anchor + body.facing * 3.
        } else {
            body.x
        };
        self.walk(mark, limit, dt);
    }
    pub(crate) fn face(&mut self, facing: f32) {
        self.0.facing = facing;
    }
    pub(crate) fn read(&self, i: u32) -> f32 {
        field(&self.0, i)
    }
    pub(crate) fn reopen(&mut self, row: &[f32], limit: f32) -> bool {
        let [x, y, face, mode, vy, walked] = *row else {
            return false;
        };
        if ![-1., 1.].contains(&face)
            || ![0., 1., 2., 3., 4., 5., 6.].contains(&mode)
            || !(300. ..=435.).contains(&y)
            || vy.abs() > 350.
            || walked.abs() > 100_000.
        {
            return false;
        }
        let mut body = Actor::new(x, limit);
        body.restore_surface(y, Some(0));
        body.facing = face;
        body.walked = walked;
        if mode == 5. || mode == 6. {
            let Some(hold) = resume::fixed_ledge(x, y, face) else {
                return false;
            };
            resume::set_grip(&mut body, hold, y, face);
            if mode == 6. {
                body.mode = Mode::Climb;
                body.grip_age = 0.18;
            }
        }
        if mode == 3. {
            body.mode = Mode::Rise;
        }
        if matches!(body.mode, Mode::Rise | Mode::Fall | Mode::Climb) {
            body.vy = vy;
        }
        self.0 = body;
        true
    }
}
