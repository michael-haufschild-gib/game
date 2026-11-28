use super::fittings::{BROAD, CLEAN, PUBLIC, RETURN, SERVE, SMALL, WASH};
use crate::core::props::Point;

pub(super) const WIDTH: usize = 15;
#[derive(Clone, Copy)]
pub(super) struct Course {
    pub(super) shoe: f32,
    pub(super) tilt: f32,
    pub(super) spin: f32,
    pub(super) place: u8,
    pub(super) fed: bool,
    pub(super) cups: bool,
    pub(super) path: f32,
    pub(super) speed: f32,
    pub(super) twist: f32,
    pub(super) proof: bool,
    pub(super) rack: f32,
    pub(super) screen: f32,
    pub(super) ending: u8,
    pub(super) dinner: f32,
    pub(super) bite: f32,
}
impl Course {
    pub(super) const fn initial() -> Self {
        Self {
            shoe: 0.12,
            tilt: (0.12 - 0.5) * 0.56,
            spin: 0.,
            place: 0,
            fed: false,
            cups: false,
            path: 0.,
            speed: 0.,
            twist: 0.18,
            proof: false,
            rack: 0.,
            screen: 0.,
            ending: 0,
            dinner: 0.,
            bite: 0.,
        }
    }
    pub(super) fn course(self) -> u8 {
        if self.tilt < 0.054 {
            0
        } else if self.tilt <= 0.19 {
            1
        } else {
            2
        }
    }
    pub(super) fn matched(self) -> bool {
        self.place == 5 && (self.twist - 0.69).abs() < 0.075
    }
    pub(super) fn lit(self) -> u8 {
        if !self.proof {
            return 0;
        }
        if self.rack >= 0.84 {
            1
        } else if self.screen >= 0.82 && self.rack < 0.22 {
            2
        } else {
            0
        }
    }
    pub(super) fn upper(&mut self, pt: Point) {
        let serve = pt.distance(SERVE) < 23.;
        if serve || pt.distance(PUBLIC) < 23. {
            self.place = 1;
            self.path = 0.;
            self.speed = 0.;
            self.bite = 0.;
            self.fed = serve;
        }
    }
    pub(super) fn lower(&mut self, pt: Point) {
        if pt.distance(SMALL) < 17. {
            self.place = 4;
        } else if pt.distance(BROAD) < 19. {
            self.place = 5;
        } else if pt.distance(RETURN) < 20. {
            self.place = 7;
        }
    }
    pub(super) fn basket(&mut self, pt: Point) {
        if pt.distance(CLEAN) < 22. {
            self.cups = true;
        } else if pt.distance(WASH) < 22. && self.screen <= 0.34 {
            self.cups = false;
        }
    }
    pub(super) fn advance(&mut self, dt: f32) {
        let torque = (self.shoe - 0.5) * 0.56 - self.tilt;
        self.spin += (torque * 22. - self.spin * 7.) * dt;
        self.tilt += self.spin * dt;
        match self.place {
            1 => self.mouth(dt),
            2 => self.chute(dt),
            8 => self.counterweight(dt),
            9 => self.rinse(dt),
            _ => {}
        }
        if self.ending != 0 {
            self.dinner = (self.dinner + dt * 0.62).min(1.);
        }
    }
    fn mouth(&mut self, dt: f32) {
        self.bite = (self.bite + dt * 0.75).min(1.);
        if self.bite < 1. || self.spin.abs() > 0.025 {
            return;
        }
        match self.course() {
            1 => self.place = 2,
            2 => self.place = 9,
            _ => {}
        }
    }
    fn chute(&mut self, dt: f32) {
        // Gravity projected onto each of the two sloped troughs. The wicker
        // hamper dissipates the impact; a released dish starts there at rest.
        let slope = if self.path < 0.59 { 0.48 } else { 0.19 };
        self.speed += (slope - self.speed * 0.85) * dt;
        let stop = if self.cups { 1. } else { 0.59 };
        self.path = (self.path + self.speed * dt).min(stop);
        if self.path >= stop {
            self.speed = 0.;
        }
        if self.path >= 1. {
            self.place = 3;
        }
    }
    fn counterweight(&mut self, dt: f32) {
        self.speed = (self.speed + dt * 0.55).min(0.58);
        self.path = (self.path - self.speed * dt).max(0.);
        if self.path <= 0. {
            self.place = 0;
            self.speed = 0.;
            self.bite = 0.;
            self.fed = false;
        }
    }
    fn rinse(&mut self, dt: f32) {
        self.speed += dt * 1.6;
        self.path = (self.path + self.speed * dt).min(1.);
        if self.path >= 1. {
            self.place = 6;
            self.speed = 0.;
            self.fed = false;
        }
    }
}
