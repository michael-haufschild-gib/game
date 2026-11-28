//! Moving circular props and vertical actor capsules, swept over the displayed frame.
use super::vector::V;
use crate::physics::traverse::{actor_get, guide_get};
#[derive(Clone, Copy, Default)]
pub(super) struct Obstacle {
    at: V,
    delta: V,
    axle: V,
    turn: V,
    radius: f32,
}
impl Obstacle {
    pub(super) fn prop(x: f32, y: f32, radius: f32, dx: f32, dy: f32) -> Option<Self> {
        if ![x, y, radius, dx, dy].iter().all(|n| n.is_finite()) || radius <= 0. {
            return None;
        }
        Some(Self {
            at: V::new(x, y),
            delta: V::new(dx.clamp(-40., 40.), dy.clamp(-40., 40.)),
            axle: V::default(),
            turn: V::default(),
            radius: radius.min(36.),
        })
    }
    fn actor(get: extern "C" fn(u32) -> f32, scene: u32, dt: f32) -> Self {
        let mode = get(4) as u8;
        let (center, half) = match mode {
            7 | 8 => (29., 12.),
            3 | 4 => (43., 22.),
            _ => (46., 29.),
        };
        let at = V::new(get(0) - scene as f32 * 960., get(1) - center);
        Self {
            at,
            delta: V::new(get(2) * dt, get(3) * dt),
            axle: V::new(0.0, half),
            turn: V::default(),
            radius: 13.8,
        }
    }
    pub(super) fn push(self, pt: V, fraction: f32) -> V {
        if self.radius <= 0. {
            return V::default();
        }
        let center = self.at - self.delta * (1. - fraction);
        let axle = self.axle - self.turn * (1.0 - fraction);
        let relative = pt - center;
        let t = (relative.dot(axle) / axle.square().max(0.0001)).clamp(-1.0, 1.0);
        let d = relative - axle * t;
        let d2 = d.square();
        if d2 >= self.radius * self.radius {
            return V::default();
        }
        if d2 < 0.0001 {
            let normal = if axle.square() > 0.0001 {
                V::new(axle.y, -axle.x) * (1.0 / axle.square().sqrt())
            } else {
                V::new(1.0, 0.0)
            };
            let sweep = self.delta + self.turn * t;
            let side = if normal.dot(sweep) < 0.0 {
                -self.radius
            } else {
                self.radius
            };
            return normal * side;
        }
        d * (self.radius / d2.sqrt() - 1.)
    }
}
#[derive(Default)]
pub(super) struct Contacts {
    pub(super) obstacles: [Obstacle; 5],
    n: usize,
    bank: Option<(V, V)>,
}
impl Contacts {
    pub(super) fn add(&mut self, prop: Obstacle) {
        if self.n < 3 {
            self.obstacles[self.n] = prop;
            self.n += 1;
        }
    }
    pub(super) fn actors(&mut self, scene: u32, flags: u32, dt: f32) {
        if flags & 1 != 0 {
            self.obstacles[3] = Obstacle::actor(actor_get, scene, dt);
            if let Some((offset, axle)) = self.bank {
                let feet = V::new(actor_get(0) - scene as f32 * 960.0, actor_get(1));
                self.obstacles[3].at = feet + offset;
                self.obstacles[3].axle = axle;
            }
        }
        if flags & 2 != 0 {
            self.obstacles[4] = Obstacle::actor(guide_get, scene, dt);
        }
    }
    pub(super) fn bend(&mut self, offset: V, axle: V) {
        if offset.square() <= 120.0 * 120.0 && axle.square() <= 52.0 * 52.0 {
            self.bank = Some((offset, axle));
        }
    }
    pub(super) fn span(&mut self, ax: f32, ay: f32, dx: f32, dy: f32) {
        if self.n == 0 || ![ax, ay, dx, dy].iter().all(|v| v.is_finite()) {
            return;
        }
        let obstacle = &mut self.obstacles[self.n - 1];
        obstacle.axle = V::new(ax.clamp(-150., 150.), ay.clamp(-150., 150.));
        obstacle.turn = V::new(dx.clamp(-50., 50.), dy.clamp(-50., 50.));
    }
}
