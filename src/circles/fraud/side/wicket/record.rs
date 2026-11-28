use super::{counter::Counter, desk::Desk};
use crate::core::checkpoint::{slot, unit};

pub(super) const WIDTH: usize = 17;
#[derive(Clone, Copy, PartialEq)]
pub(super) struct Wicket {
    pub(super) desk: Desk,
    pub(super) counter: Counter,
}
impl Wicket {
    pub(super) const fn initial() -> Self {
        Self {
            desk: Desk::empty(),
            counter: Counter::bare(),
        }
    }
    pub(super) fn fields(self) -> [f32; WIDTH] {
        let d = self.desk;
        let c = self.counter;
        [
            d.step,
            d.tilt,
            d.paper.into(),
            d.travel,
            d.speed,
            d.tally.into(),
            d.drawer,
            d.seal.into(),
            c.eye.into(),
            c.haul,
            c.stool,
            c.lean,
            c.rate,
            c.palm.into(),
            c.route.into(),
            c.walk,
            c.clerk,
        ]
    }
    pub(super) fn restore(f: [f32; WIDTH], frontier: u32) -> Option<Self> {
        let [
            step,
            tilt,
            paper,
            travel,
            speed,
            tally,
            drawer,
            seal,
            eye,
            haul,
            stool,
            lean,
            rate,
            palm,
            route,
            walk,
            clerk,
        ] = f;
        let desk = Desk {
            step,
            tilt,
            paper: slot(paper, 2)?,
            travel,
            speed,
            tally: slot(tally, 3)?,
            drawer,
            seal: slot(seal, 1)? != 0,
        };
        let counter = Counter {
            eye: slot(eye, 2)?,
            haul,
            stool,
            lean,
            rate,
            palm: slot(palm, 1)? != 0,
            route: slot(route, 2)?,
            walk,
            clerk,
        };
        let office = Self { desk, counter };
        (office.valid(frontier) && desk.sound() && counter.sound()).then_some(office)
    }
    fn valid(self, frontier: u32) -> bool {
        if frontier < 50 {
            return self == Self::initial();
        }
        if frontier < 53 && (self.desk.tally > 2 || self.desk.drawer > 0.) {
            return false;
        }
        if frontier < 55 || !self.desk.seal {
            return self.counter == Counter::bare();
        }
        true
    }
}
impl Desk {
    fn sound(self) -> bool {
        let position = (72. ..=162.).contains(&self.step) && unit(self.tilt) && unit(self.drawer);
        let drawer = self.tally == 3 || self.drawer <= 0.13 && !self.seal;
        let paper = match self.paper {
            0 => self.travel == 0. && self.speed == 0. && self.tally == 0,
            1 => self.travel > 0. && self.travel < 1. && self.speed.abs() <= 3. && self.tally == 0,
            _ => self.travel == 1. && self.speed == 0. && self.tally != 0,
        };
        position && drawer && paper
    }
}
impl Counter {
    fn sound(self) -> bool {
        let setup = unit(self.haul) && (86. ..=239.).contains(&self.stool);
        let beam = self.lean.abs() <= 1. && self.rate.abs() <= 7.;
        let locked = !self.palm || self.placement() > 0;
        let choice = if self.route == 0 {
            self.walk == 0.
        } else {
            self.route == self.placement() && self.palm
        };
        setup && beam && locked && choice && unit(self.walk) && (86. ..=275.).contains(&self.clerk)
    }
}
