use crate::core::props::Point;
use crate::physics::traverse::working_floor;

#[derive(Clone, Copy)]
pub(super) enum Vessel {
    Copper,
    Jar,
}
#[derive(Clone, Copy, PartialEq)]
pub(super) struct Carrier {
    pub(super) share: f32,
    pub(super) lid: bool,
    pub(super) rig: u8,
    pub(super) eye: f32,
    pub(super) travel: f32,
    pub(super) stalled: bool,
}
pub(super) fn location(t: f32) -> f32 {
    85. + 199. * t
}
pub(super) fn from_x(x: f32) -> f32 {
    ((x - 85.) / 199.).clamp(0., 1.)
}
pub(super) fn ground(site: u32, x: f32) -> f32 {
    working_floor(site, x)
}
impl Carrier {
    pub(super) const fn new() -> Self {
        Self {
            share: 0.5,
            lid: false,
            rig: 0,
            eye: 0.26,
            travel: 0.,
            stalled: false,
        }
    }
    pub(super) fn fill(&self, v: Vessel) -> f32 {
        match v {
            Vessel::Copper => 3.2 * self.share / 2.9,
            Vessel::Jar => 3.2 * (1. - self.share) / 2.45,
        }
    }
    pub(super) fn mass_center(&self) -> f32 {
        let copper = 0.39 + 3.2 * self.share;
        let jar = 0.97 + 3.2 * (1. - self.share);
        (0.17 * copper + 0.83 * jar) / (copper + jar)
    }
    pub(super) fn hands(&self, site: u32, center: f32) -> [Point; 2] {
        let left = center - 34.;
        let right = center + 34.;
        let rear = ground(site, left);
        let front = ground(site, right);
        let mean = (rear + front) * 0.5 - 52.;
        let heave = if self.rig == 2 { 0.32 } else { 0.95 };
        let error = if self.rig == 2 {
            13. * (self.mass_center() - self.eye)
        } else {
            0.
        };
        [
            Point::new(left + 10., mean + (rear - front) * 0.5 * heave - error),
            Point::new(right - 10., mean + (front - rear) * 0.5 * heave + error),
        ]
    }
    pub(super) fn issue(&self, t: f32) -> u8 {
        if self.rig == 0 {
            return 17;
        }
        let center = location(t);
        let [back, front] = self.hands(21, center);
        let tilt = ((front.y - back.y) / (front.x - back.x)).abs();
        if self.rig == 2 && (self.eye - self.mass_center()).abs() > 0.105 {
            return 18;
        }
        if self.rig == 1 && self.mass_center() > 0.49 {
            return 19;
        }
        let copper = self.fill(Vessel::Copper) + tilt * 1.83;
        let jar = self.fill(Vessel::Jar) + tilt * 0.9;
        if (copper > 1. && (!self.lid || self.rig == 2)) || jar > 1. {
            return 20;
        }
        0
    }
    pub(super) fn pull(&mut self, t: f32) -> u8 {
        if self.rig == 0 {
            return 17;
        }
        if t <= self.travel {
            self.travel = t;
            self.stalled = false;
            return 21;
        }
        while self.travel + 0.0001 < t {
            let next = (self.travel + 0.012).min(t);
            let fault = self.issue(next);
            if fault != 0 {
                self.stalled = true;
                return fault;
            }
            self.travel = next;
        }
        self.stalled = false;
        if self.travel > 0.99 { 22 } else { 21 }
    }
}
