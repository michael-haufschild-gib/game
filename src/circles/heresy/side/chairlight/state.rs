use super::optics::{self, EAST, HOME, WEST};
use crate::core::props::Point;

#[derive(Clone, Copy, PartialEq)]
pub(super) struct Chair {
    pub(super) phase: u8,
    pub(super) views: u8,
    pub(super) side: u8,
    pub(super) entered: bool,
    pub(super) clerk: f32,
    pub(super) load: f32,
    pub(super) speed: f32,
    pub(super) shoe: f32,
    pub(super) sworn: bool,
    pub(super) sat: f32,
}
#[derive(Clone, Copy)]
pub(super) struct Company {
    pub(super) eye: Point,
    pub(super) sole: f32,
    pub(super) guide: f32,
    pub(super) heels: f32,
    pub(super) seat: f32,
    pub(super) lamp: Point,
    pub(super) registered: bool,
}
impl Company {
    pub(super) const BLANK: Self = Self {
        eye: Point::new(0., 335.),
        sole: 423.,
        guide: 0.,
        heels: 423.,
        seat: 370.,
        lamp: Point::new(286., 365.),
        registered: false,
    };
}
impl Chair {
    pub(super) const NEW: Self = Self {
        phase: 0,
        views: 0,
        side: 0,
        entered: false,
        clerk: HOME,
        load: 0.,
        speed: 0.,
        shoe: 0.,
        sworn: false,
        sat: 0.,
    };
    pub(super) fn passage(&mut self, id: u32) {
        let latch = if id == 0 { 1 } else { 2 };
        self.side = if self.entered || self.side == latch {
            0
        } else {
            latch
        };
        self.entered = false;
    }
    fn crossing(&mut self, c: Company) {
        if self.side == 0 {
            return;
        }
        if c.sole > 432. {
            self.entered = true;
        }
        if self.entered && (c.eye.x < WEST - 62. || c.eye.x > EAST + 62.) {
            self.side = 0;
            self.entered = false;
        }
    }
    pub(super) fn lit(self, c: Company) -> bool {
        optics::passes(c.lamp, self.load, self.shoe)
    }
    pub(super) fn visible(self, c: Company) -> bool {
        self.lit(c) && optics::passes(c.eye, self.load, self.shoe)
    }
    pub(super) fn view(&mut self, low: bool, c: Company) {
        if self.phase != 1 || self.sat < 0.94 || !self.lit(c) {
            return;
        }
        if low {
            if self.side > 0 && self.entered && c.sole > 469. && self.visible(c) {
                self.views |= 2;
            }
        } else if self.side == 0
            && c.sole < 426.
            && optics::ray(c.eye).is_some()
            && !self.visible(c)
        {
            self.views |= 1;
        }
    }
    fn weight(&mut self, dt: f32, wanted: f32) {
        self.speed += (95. * (wanted - self.load) - 17. * self.speed) * dt;
        self.load = (self.load + self.speed * dt).clamp(0., 7.4);
        if (self.load - wanted).abs() < 0.003 && self.speed.abs() < 0.025 {
            self.load = wanted;
            self.speed = 0.;
        }
    }
    pub(super) fn advance(&mut self, dt: f32, c: Company) {
        if self.phase == 0 && c.registered {
            self.phase = 1;
        }
        if self.phase == 0 {
            return;
        }
        self.crossing(c);
        let near = (c.guide - c.seat).abs() < 7. && (c.heels - 423.).abs() < 3.;
        let nest = if self.phase == 1 && near { 1. } else { 0. };
        self.sat += (nest - self.sat).clamp(-dt * 1.65, dt * 0.98);
        if self.phase >= 2 && self.sat < 0.04 && (c.guide - c.seat).abs() > 24. {
            self.clerk = (self.clerk - dt * 52.).max(c.seat);
        }
        let clerk = if self.phase >= 2 {
            ((8. - (self.clerk - c.seat).abs()) / 8.).clamp(0., 1.)
        } else {
            0.
        };
        let helping =
            self.phase == 3 && self.sworn && (c.eye.x - 652.).abs() < 75. && c.sole < 431.;
        self.weight(
            dt,
            5.4 * self.sat + if helping { 1.25 } else { 6.9 } * clerk,
        );
        if self.phase == 2 && clerk == 1. && self.load > 6.8 {
            self.phase = 3;
        }
    }
}
