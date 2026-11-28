//! The women follow the cuff until both have found the physical landing.
use super::washing::{HOME, SINK, Washing};
use crate::physics::traverse::actor_get;

impl Washing {
    pub(super) fn advance(&mut self, dt: f32, limit: f32, occupied: bool) {
        self.take_out(dt);
        let x = actor_get(0);
        let separation = (self.bodies[1].read(0) - x).abs();
        if self.joined && (occupied || separation > 133.) {
            self.joined = false;
            self.say();
        }
        if self.joined {
            for (i, p) in self.bodies.iter_mut().enumerate() {
                let goal = (x - [83., 40.][i]).clamp(HOME[i], SINK[i]);
                p.walk(goal, limit, dt);
            }
            self.arrive();
        } else if !self.sink {
            for body in &mut self.bodies {
                body.rest(limit, dt);
            }
        }
        if self.route > 0 {
            self.fit = (self.fit + dt * 0.56).min(1.);
        }
        self.finish_work(dt);
        if self.joined || self.draft.is_some() || self.settle > 0. {
            self.hang(dt);
            self.settle = (self.settle - dt).max(0.);
        }
    }
    fn arrive(&mut self) {
        if self
            .bodies
            .iter()
            .zip(SINK)
            .all(|(b, x)| (b.read(0) - x).abs() < 1.)
        {
            self.bodies[0].face(1.);
            self.bodies[1].face(-1.);
            self.sink = true;
            self.joined = false;
            self.say();
        }
    }
    fn finish_work(&mut self, dt: f32) {
        if self.work == 0. {
            return;
        }
        self.work += dt * 0.55;
        if self.work >= 1. {
            self.work = 0.;
            self.visits += 1;
            self.say();
        }
    }
}
