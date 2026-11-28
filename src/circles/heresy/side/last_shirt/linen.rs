//! The wet mass hangs below three upper holds. Loose folds keep their velocity.
use crate::core::props::Point;
use crate::physics::traverse::working_floor;

pub(super) const N: usize = 9;
#[derive(Clone, Copy)]
struct Fold {
    up: Point,
    hem: Point,
    dy: f32,
    dx: f32,
    caught: bool,
}
pub(super) struct Linen([Fold; N]);

const fn p(x: f32, y: f32) -> Point {
    Point::new(x, y)
}
fn along(a: Point, b: Point, t: f32) -> Point {
    p(
        a.x + (b.x - a.x) * t,
        a.y + (b.y - a.y) * t + 14. * t * (1. - t),
    )
}
fn floor(x: f32) -> f32 {
    let scene = (x / 960.).floor();
    working_floor(scene as u32, x - scene * 960.)
}
impl Fold {
    fn advance(&mut self, depth: f32, dt: f32) {
        let previous = self.hem;
        let weight_y = self.up.y + depth;
        self.dx += ((self.up.x - self.hem.x) * 99. - self.dx * 14.) * dt;
        self.dy += ((weight_y - self.hem.y) * 79. + 39. - self.dy * 11.) * dt;
        let x = self.hem.x + self.dx * dt;
        let lip = floor(x) - 1.;
        self.caught = previous.y > lip + 0.25 && floor(previous.x) > lip + 6.;
        if self.caught {
            self.dx = 0.;
        } else {
            self.hem.x = x;
        }
        let side = (self.up.x - self.hem.x).abs().min(depth);
        let taut = self.up.y + (depth * depth - side * side).max(0.).sqrt();
        self.hem.y = (self.hem.y + self.dy * dt)
            .min(taut)
            .min(floor(self.hem.x) - 1.);
        self.dy = (self.hem.y - previous.y) / dt;
    }
}
impl Linen {
    pub(super) fn new(a: Point, b: Point, c: Point) -> Self {
        let fold = Fold {
            up: a,
            hem: a,
            dx: 0.,
            dy: 0.,
            caught: false,
        };
        let mut cloth = Self([fold; N]);
        cloth.hang(a, b, c, 0.);
        cloth
    }
    // Two sewn neighbours share tension when the hem is drawn past its cut length.
    fn tension(&mut self, dt: f32) {
        for i in 1..N {
            let (left, right) = self.0.split_at_mut(i);
            let a = &mut left[i - 1];
            let b = &mut right[0];
            let dx = b.hem.x - a.hem.x;
            let dy = b.hem.y - a.hem.y;
            let line = dx.hypot(dy);
            let rest = (a.up.distance(b.up) + 5.).max(13.);
            if line > rest {
                let pull = (line - rest) * 48. * dt / line;
                a.dx += pull * dx;
                b.dx -= pull * dx;
                a.dy += pull * dy;
                b.dy -= pull * dy;
            }
        }
    }
    pub(super) fn hang(&mut self, a: Point, b: Point, c: Point, dt: f32) {
        if dt > 0. {
            self.tension(dt);
        }
        for (i, f) in self.0.iter_mut().enumerate() {
            let t = i as f32 / (N - 1) as f32;
            f.up = if t <= 0.5 {
                along(a, b, 2. * t)
            } else {
                along(b, c, 2. * t - 1.)
            };
            let depth = 12. + 38. * (std::f32::consts::PI * t).sin();
            if dt == 0. {
                f.hem = p(f.up.x, (f.up.y + depth).min(floor(f.up.x) - 1.));
                continue;
            }
            f.advance(depth, dt);
        }
    }
    pub(super) fn point(&self, i: usize, k: u32) -> f32 {
        let Some(f) = self.0.get(i) else { return 0. };
        match k {
            0 => f.up.x,
            1 => f.up.y,
            2 => f.hem.x,
            3 => f.hem.y,
            4 => f32::from(f.caught),
            _ => 0.,
        }
    }
}
