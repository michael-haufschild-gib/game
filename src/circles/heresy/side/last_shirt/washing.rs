use super::linen::Linen;
use crate::{
    core::props::Point,
    physics::traverse::{actor_get, washer::Washer},
};
pub(super) const HOME: [f32; 2] = [37. * 960. + 758., 37. * 960. + 811.];
pub(super) const SINK: [f32; 2] = [39. * 960. + 52., 39. * 960. + 119.];
pub(super) const MAX: f32 = 39. * 960. + 171.;
pub(super) fn hand() -> Point {
    if [5., 6.].contains(&actor_get(4)) {
        let lip = actor_get(8);
        return Point::new(
            actor_get(7) - 3. * actor_get(5),
            lip + ((actor_get(1) - lip) * 0.23).clamp(0., 12.),
        );
    }
    Point::new(actor_get(0) + actor_get(5) * 15., actor_get(1) - 40.)
}
fn pin(body: &Washer, offset: f32, h: f32) -> Point {
    Point::new(body.read(0) + offset, body.read(1) - h)
}
pub(super) struct Washing {
    pub(super) bodies: [Washer; 2],
    pub(super) linen: Linen,
    pub(super) visible: bool,
    pub(super) joined: bool,
    pub(super) sink: bool,
    pub(super) route: u8,
    pub(super) fit: f32,
    pub(super) visits: u8,
    pub(super) work: f32,
    pub(super) revision: u32,
    pub(super) draft: Option<Point>,
    pub(super) cuff: Point,
    pub(super) settle: f32,
    pub(super) open: f32,
}
impl Washing {
    pub(super) fn new() -> Self {
        let bodies = HOME.map(|x| Washer::new(x, MAX));
        let cuff = pin(&bodies[0], -14., 18.);
        let linen = Linen::new(cuff, cuff, cuff);
        Self {
            bodies,
            linen,
            cuff,
            visible: false,
            joined: false,
            sink: false,
            route: 0,
            fit: 0.,
            visits: 0,
            work: 0.,
            revision: 0,
            draft: None,
            settle: 0.,
            open: 0.,
        }
    }
    pub(super) fn say(&mut self) {
        self.revision = self.revision.wrapping_add(1);
        self.settle = 1.5;
    }
    pub(super) fn dock(&self, i: usize) -> Point {
        pin(
            &self.bodies[i],
            if i == 0 { 1. } else { -16. },
            if i == 0 { 58. } else { 42. },
        )
    }
    pub(super) fn rest_collar(&self) -> Point {
        pin(&self.bodies[0], 31., 30.)
    }
    pub(super) fn collar(&self) -> Point {
        self.draft.unwrap_or_else(|| self.rest_collar())
    }
    fn unfolded(&self, at: Point) -> Point {
        let basket = pin(&self.bodies[0], -14., 18.);
        let t = self.open;
        Point::new(
            basket.x + (at.x - basket.x) * t,
            basket.y + (at.y - basket.y) * t - 8. * t * (1. - t),
        )
    }
    pub(super) fn free(&self) -> Point {
        self.unfolded(pin(&self.bodies[1], 19., 24.))
    }
    pub(super) fn take_out(&mut self, dt: f32) {
        if self.open == 1. {
            return;
        }
        let distance = (actor_get(0) - HOME[1]).abs();
        let target = if self.joined {
            1.
        } else {
            ((232. - distance) / 137.).clamp(0., 1.)
        };
        if self.open < target {
            self.open = (self.open + dt * 1.15).min(target);
            self.settle = 1.;
        }
    }
    pub(super) fn pinch(&mut self) {
        if hand().distance(self.cuff) > 73. {
            return;
        }
        self.joined = !self.joined;
        self.say();
    }
    pub(super) fn present(&mut self) {
        let Some(p) = self.draft.take() else {
            return;
        };
        self.settle = 1.5;
        if p.distance(hand()) >= 71. {
            return;
        }
        if let Some(i) = (0..2).find(|&i| p.distance(self.dock(i)) < 18.) {
            self.route = i as u8 + 1;
            self.say();
        }
    }
    pub(super) fn use_at_ice(&mut self) {
        if self.work > 0. || self.visits >= 2 {
            return;
        }
        self.work = 0.001;
        self.say();
    }
    pub(super) fn hang(&mut self, dt: f32) {
        let target = if self.joined {
            hand()
        } else if self.sink {
            self.collar()
        } else {
            self.free()
        };
        let dx = target.x - self.cuff.x;
        let dy = target.y - self.cuff.y;
        let rate = if dt > 0. {
            (240. * dt / dx.hypot(dy).max(0.01)).min(1.)
        } else {
            1.
        };
        self.cuff = Point::new(self.cuff.x + dx * rate, self.cuff.y + dy * rate);
        self.spread(dt);
    }
    pub(super) fn spread(&mut self, dt: f32) {
        let a = self.unfolded(pin(&self.bodies[0], 10., 40.));
        let b = self.unfolded(pin(&self.bodies[1], -9., 36.));
        self.linen.hang(a, b, self.cuff, dt);
    }
}
