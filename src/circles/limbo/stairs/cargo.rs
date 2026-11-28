//! Sand-filled cloth falls as one load. It can bear on wood or the other
//! sack, and deforms briefly as its vertical momentum reaches that support.
use crate::core::checkpoint::slot;
use crate::core::props::Point;
pub(super) const WIDTH: usize = 6;
pub(super) const LOOSE: u8 = 4;
const STREET: u8 = 1;
const OTHER: u8 = 5;
#[derive(Clone, Copy)]
pub(super) struct Body {
    pub(super) at: Point,
    speed: f32,
    bearing: u8,
    compression: f32,
    rebound: f32,
}
#[derive(Clone, Copy)]
pub(super) struct Place {
    pub(super) x: f32,
    pub(super) top: f32,
}
impl Body {
    pub(super) const fn at(x: f32, y: f32) -> Self {
        Self {
            at: Point::new(x, y),
            speed: 0.,
            bearing: 0,
            compression: 0.,
            rebound: 0.,
        }
    }
    pub(super) fn release(at: Point, i: usize) -> Self {
        let floor = crate::physics::traverse::working_floor(2, at.x) - depth(i);
        Self::at(at.x, at.y.min(floor))
    }
    pub(super) fn platform(self, other: u8) -> u8 {
        match self.bearing {
            2..=4 => self.bearing - 1,
            OTHER => other,
            _ => 0,
        }
    }
    pub(super) fn under(self) -> u8 {
        self.platform(0)
    }
    pub(super) fn supported(self) -> bool {
        self.bearing != 0
    }
    pub(super) fn on_sack(self) -> bool {
        self.bearing == OTHER
    }
    pub(super) fn softness(self) -> f32 {
        self.compression
    }
    pub(super) fn fields(self) -> [f32; WIDTH] {
        [
            self.at.x,
            self.at.y,
            self.speed,
            self.bearing.into(),
            self.compression,
            self.rebound,
        ]
    }
    pub(super) fn load(f: &[f32]) -> Option<Self> {
        let &[x, y, speed, bearing, compression, rebound] = f else {
            return None;
        };
        let b = Self {
            at: Point::new(x, y),
            speed,
            bearing: slot(bearing, 5)?,
            compression,
            rebound,
        };
        ((200. ..=760.).contains(&x)
            && (110. ..=415.).contains(&y)
            && (0. ..=600.).contains(&speed)
            && (0. ..=0.31).contains(&compression)
            && rebound.abs() <= 5.
            && (b.bearing == 0 || speed == 0.))
            .then_some(b)
    }
    pub(super) fn advance(&mut self, dt: f32, i: usize, steps: [Point; 3], other: Option<Place>) {
        let old = self.at.y;
        self.speed = (self.speed + 565. * dt).min(600.);
        let next = old + self.speed * dt;
        let hit = self.surface(i, steps, other);
        self.settle(dt, next, hit, i);
    }
    pub(super) fn surface(self, i: usize, steps: [Point; 3], other: Option<Place>) -> (f32, u8) {
        let sole = depth(i);
        let floor = crate::physics::traverse::working_floor(2, self.at.x) - sole;
        let mut hit = (floor, STREET);
        for (n, step) in steps.iter().enumerate() {
            let top = step.y - 3. - sole;
            let key = n as u8 + 2;
            if (self.at.x - step.x).abs() < 30. && self.can_land(top, key) && top < hit.0 {
                hit = (top, key);
            }
        }
        if let Some(p) = other
            && (self.at.x - p.x).abs() < 25.
        {
            let top = p.top - sole;
            if self.can_land(top, OTHER) && top < hit.0 {
                hit = (top, OTHER);
            }
        }
        hit
    }
    fn can_land(self, top: f32, key: u8) -> bool {
        self.at.y <= top + 0.6 || self.bearing == key
    }
    fn settle(&mut self, dt: f32, next: f32, (height, key): (f32, u8), i: usize) {
        if next >= height || self.bearing == key {
            if self.bearing == 0 {
                self.rebound = (self.rebound + self.speed * (0.012 + 0.0017 * i as f32)).min(4.8);
            }
            self.at.y = height;
            self.bearing = key;
            self.speed = 0.;
        } else {
            self.at.y = next;
            self.bearing = 0;
        }
        self.rebound += (-160. * self.compression - 15. * self.rebound) * dt;
        self.compression = (self.compression + self.rebound * dt).clamp(0., 0.31);
    }
}
pub(super) const fn depth(i: usize) -> f32 {
    if i == 0 { 15. } else { 13. }
}
