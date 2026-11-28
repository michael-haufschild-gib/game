//! One signed axis crosses the join. The front post is nine units ahead of its axle.
use crate::core::props::Point;
use crate::physics::traverse::working_floor;

pub(super) const START: f32 = -77.;
pub(super) const POCKET: f32 = -46.;
pub(super) const HATCH: f32 = -26.;
pub(super) const SCREEN: f32 = 62.;
pub(super) const SEAM: f32 = 46. * 960.;
pub(super) fn floor(x: f32) -> f32 {
    working_floor(45, 960. + x)
}
#[derive(Clone, Copy)]
pub(super) struct Ward {
    pub(super) invited: bool,
    pub(super) x: f32,
    pub(super) purchase: f32,
    pub(super) speed: f32,
    pub(super) transfer: f32,
    pub(super) tea: f32,
    pub(super) splash: f32,
    pub(super) recoil: f32,
    pub(super) route: u8,
    pub(super) resting: f32,
    pub(super) answering: f32,
    pub(super) calls: u8,
    pub(super) revision: u32,
    pub(super) event: u8,
    pub(super) grip: Option<(u16, Point)>,
}
impl Default for Ward {
    fn default() -> Self {
        Self {
            invited: false, x: START, purchase: START, speed: 0., transfer: 0., tea: 0.88,
            splash: 0., recoil: 0., route: 0, resting: 0., answering: 0., calls: 0,
            revision: 0, event: 0, grip: None,
        }
    }
}
impl Ward {
    pub(super) fn moving(&self) -> bool {
        let unsettled=self.speed!=0. || self.x!=self.purchase || self.recoil>0. || self.splash>0.;
        let footing=self.transfer<1. && (self.x-POCKET).abs()<6. && self.invited;
        let service=self.route>0 && (self.resting<1. || self.answering>0.);
        unsettled || footing || service
    }
    pub(super) fn signal(&mut self, event: u8) {
        self.event = event;
        self.revision = self.revision.wrapping_add(1);
    }
    pub(super) fn dock(&self) -> u8 {
        if self.transfer < 1. || self.speed.abs() > 2. || self.recoil > 0. {
            return 0;
        }
        if (self.x - HATCH).abs() < 3. { 1 }
        else if (self.x - SCREEN).abs() < 3. { 2 }
        else { 0 }
    }
    pub(super) fn axle(&self, offset: f32) -> f32 {
        floor(self.x + offset) - 5.
    }
    pub(super) fn rail(&self, x: f32) -> f32 {
        let back = self.axle(-64.);
        let front = self.axle(-9.);
        let load = 4. * (1. - self.transfer) + 2. * self.resting;
        back + (front - back) * (x - self.x + 64.) / 55. - 26. + load
    }
    pub(super) fn wrist(&self, kind: u16) -> Point {
        match kind {
            4000 => Point::new(-99., floor(-99.) - 39.),
            4001 => Point::new(self.x, self.rail(self.x) - 10.),
            4002 => Point::new(POCKET-9., floor(POCKET - 9.) - 8.),
            4003 => Point::new(18. + (self.x - HATCH) * 0.5, 382.),
            4004 => Point::new(HATCH, floor(HATCH) - 7.),
            4005 => Point::new(self.x - 13., self.rail(self.x - 13.) - 6.5),
            4006 => Point::new(self.x + 16., floor(self.x + 20.) - 43.),
            _ => Point::new(-13., 377.),
        }
    }
    pub(super) fn piece(&self, kind: u16) -> Point {
        self.grip.filter(|(held, _)| *held == kind)
            .map_or_else(|| self.wrist(kind), |(_, point)| point)
    }
    pub(super) fn touch(&mut self, kind: u16) {
        match kind {
            4000 if !self.invited => { self.invited = true; self.signal(1); }
            4007 if self.resting == 1. && self.answering == 0. => {
                self.answering = 1.; self.calls = self.calls.saturating_add(1); self.signal(8);
            }
            _ => {}
        }
    }
}
