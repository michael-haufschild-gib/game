//! An overhanging damp proof. Differential face strain sets the free bend.
//! Self-weight adds the deflection of a uniformly loaded clamped strip.
use crate::core::props::Point;

pub(super) const HOOK: Point = Point::new(606., 384.);
const ROOT: Point = Point::new(544., 385.);
const LENGTH: f32 = 68.;
#[derive(Clone, Copy)]
pub(super) struct Paper {
    pub(super) wet: f32,
    pub(super) bend: f32,
    pub(super) speed: f32,
}
impl Paper {
    pub(super) const fn damp() -> Self {
        Self {
            wet: 1.,
            bend: 1.92,
            speed: 0.,
        }
    }
    pub(super) fn tick(&mut self, dt: f32, light: f32) {
        // A shaded edge wicks water back out of the felt backing.
        let dry = (light / 0.57).clamp(0., 1.);
        let rate = (1. - self.wet) * (1. - dry) * 0.67 - self.wet * dry * 1.19;
        self.wet = (self.wet + dt * rate).clamp(0., 1.);
        let free = 0.035 + 1.885 * self.wet;
        self.speed += dt * ((free - self.bend) * 19. - self.speed * 7.2);
        self.bend = (self.bend + self.speed * dt).clamp(0.025, 1.96);
    }
    pub(super) fn point(self, fraction: f32, hand: Option<Point>, caught: bool) -> Point {
        let u = fraction.clamp(0., 1.);
        let mut p = self.unloaded(u);
        let load = if caught { Some(HOOK) } else { hand };
        if let Some(load) = load {
            let tip = self.unloaded(1.);
            let shape = u * u * (3. - u) * 0.5;
            p.x += (load.x - tip.x).clamp(-36., 36.) * shape;
            p.y += (load.y - tip.y).clamp(-67., 46.) * shape;
        }
        p
    }
    fn unloaded(self, u: f32) -> Point {
        let theta = self.bend;
        let sag = (2.2 + 7.6 * self.wet) * u * u * (6. - 4. * u + u * u) / 3.;
        Point::new(
            ROOT.x + LENGTH * (theta * u).sin() / theta,
            ROOT.y + LENGTH * (1. - (theta * u).cos()) / theta + sag,
        )
    }
    pub(super) fn bears(self) -> bool {
        self.unloaded(1.).distance(HOOK) < 13. && self.bend < 0.38
    }
}
