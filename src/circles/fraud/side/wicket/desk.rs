//! The green board is linked to the tray arm. The brass shoe is struck by
//! the paper falling into the drawer. The reading shutter has no such linkage.
use crate::core::props::Point;

#[derive(Clone, Copy, PartialEq)]
pub(super) struct Desk {
    pub(super) step: f32,
    pub(super) tilt: f32,
    pub(super) paper: u8,
    pub(super) travel: f32,
    pub(super) speed: f32,
    pub(super) tally: u8,
    pub(super) drawer: f32,
    pub(super) seal: bool,
}
pub(super) const LIP: Point = Point::new(174., 355.);
pub(super) const STAMP: Point = Point::new(795., 351.);
impl Desk {
    pub(super) const fn empty() -> Self {
        Self {
            step: 83.,
            tilt: 0.5,
            paper: 0,
            travel: 0.,
            speed: 0.,
            tally: 0,
            drawer: 0.,
            seal: false,
        }
    }
    pub(super) fn reaches(self) -> bool {
        (self.step - 145.).abs() <= 8.
    }
    pub(super) fn put_paper(&mut self, at: Point) {
        if self.paper == 0 && self.reaches() && at.distance(LIP) < 17. {
            self.paper = 1;
            self.travel = 0.19;
            self.speed = 0.;
        }
    }
    pub(super) fn advance(&mut self, dt: f32) {
        if self.paper != 1 {
            return;
        }
        let gravity = if self.travel > 0.78 {
            3.2
        } else {
            (self.tilt - 0.5) * 4.8
        };
        let friction = 0.44;
        if gravity.abs() <= friction && self.speed.abs() < 0.009 {
            self.speed = 0.;
            return;
        }
        let pushed = self.speed + gravity * dt;
        self.speed = pushed.signum() * (pushed.abs() - friction * dt).max(0.);
        self.travel += self.speed * dt;
        if self.travel >= 1. {
            self.paper = 2;
            self.tally = 1;
            self.travel = 1.;
            self.speed = 0.;
        } else if self.travel <= 0. {
            self.paper = 0;
            self.travel = 0.;
            self.speed = 0.;
        }
    }
    pub(super) fn compare(&mut self, to: Point) {
        if self.tally == 2 && to.distance(STAMP) < 13. {
            self.tally = 3;
        }
    }
    pub(super) fn axle(&mut self, to: Point) {
        self.drawer = ((to.x - 746.) / 75.).clamp(0., if self.tally == 3 { 1. } else { 0.13 });
    }
    pub(super) fn read(&mut self) {
        if self.drawer >= 0.78 && self.tally == 3 {
            self.seal = true;
        }
    }
}
