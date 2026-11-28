use super::metal::{Metal, flag, frac, prop, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

#[derive(Clone)]
pub(super) struct Sorter {
    mirror: f32,
    lip: f32,
    pivot: f32,
    travel: f32,
    route: u8,
    dropped: bool,
    read: bool,
}

impl Default for Sorter {
    fn default() -> Self {
        Self {
            mirror: 0.15,
            lip: 0.24,
            pivot: 0.76,
            travel: 0.0,
            route: 0,
            dropped: false,
            read: false,
        }
    }
}

impl Sorter {
    fn gap(&self) -> f32 {
        14.0 + 16.0 * self.lip
    }
    fn pounds(&self) -> f32 {
        (0.8 + self.pivot) * 3.6
    }
    fn reflected(&self) -> bool {
        (self.mirror - 0.64).abs() < 0.12
    }
    fn token(&self) -> Point {
        let t = self.travel;
        if !self.dropped {
            return xy(337.0, 370.0);
        }
        if t < 0.53 {
            return xy(377.0 + 281.0 * t, 298.0 + 91.0 * t * t);
        }
        let u = (t - 0.53) / 0.47;
        let target = if self.route == 2 { 649.0 } else { 363.0 };
        xy(526.0 + (target - 526.0) * u, 324.0 + 78.0 * u * u)
    }
    fn proof(&self) -> bool {
        self.route == 2 && self.travel >= 1.0 && self.reflected()
    }
    fn control(&self, id: u32) -> Prop {
        let free = !self.read;
        match id {
            0 => prop(
                Metal::Mirror,
                xy(419.0 + 165.0 * self.mirror, 394.0),
                -0.35,
                self.reflected(),
                free,
            ),
            1 => prop(
                Metal::Lip,
                xy(477.0, 282.0 + 46.0 * self.lip),
                0.0,
                self.gap() > 23.0,
                free,
            ),
            _ => prop(
                Metal::Pivot,
                xy(520.0 + 68.0 * self.pivot, 367.0),
                0.0,
                self.pounds() < 4.12,
                free,
            ),
        }
    }
}

impl Work<7> for Sorter {
    const COUNT: u32 = 6;
    fn item(&self, id: u32) -> Option<Prop> {
        Some(match id {
            0..=2 => self.control(id),
            3 => prop(
                Metal::Token,
                self.token(),
                self.travel * 7.0,
                self.dropped,
                !self.read && (!self.dropped || self.travel >= 1.0),
            ),
            4 => prop(
                Metal::Receipt,
                xy(648.0, 396.0),
                0.0,
                self.read,
                self.proof() && !self.read,
            ),
            5 => prop(Metal::Beam, xy(507.0, 327.0), 0.0, self.route == 2, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        if id < 3 { Handle::Rail } else { Handle::Touch }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if self.dropped && self.travel < 1.0 {
            return;
        }
        match id {
            0 => self.mirror = frac(at.x, 419.0, 584.0),
            1 => self.lip = frac(at.y, 282.0, 328.0),
            2 => self.pivot = frac(at.x, 520.0, 588.0),
            _ => {}
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 3 {
            self.dropped = !self.dropped;
            self.travel = 0.0;
            self.route = 0;
        }
        if id == 4 && self.proof() {
            self.read = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if !self.dropped || self.travel >= 1.0 {
            return;
        }
        self.travel = (self.travel + dt * (0.4 + 0.72 * self.travel)).min(1.0);
        if self.travel >= 0.53 && self.route == 0 {
            self.route = if self.gap() >= 23.0 && self.pounds() <= 4.12 {
                2
            } else {
                1
            };
        }
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => self.travel,
            2 => f32::from(self.route == 2),
            3 => f32::from(self.read),
            4 => self.gap(),
            5 => self.pounds(),
            7 => self.mirror,
            8 => f32::from(self.route),
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 7] {
        [
            self.mirror,
            self.lip,
            self.pivot,
            self.travel,
            f32::from(self.route),
            f32::from(self.dropped),
            f32::from(self.read),
        ]
    }
    fn read([mirror, lip, pivot, travel, k, d, r]: [f32; 7]) -> Option<Self> {
        let m = Self {
            mirror,
            lip,
            pivot,
            travel,
            route: slot(k, 2)?,
            dropped: flag(d)?,
            read: flag(r)?,
        };
        ([mirror, lip, pivot, travel].into_iter().all(unit)
            && (!m.read || m.proof())
            && (m.dropped || travel == 0.0))
            .then_some(m)
    }
}
