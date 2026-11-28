use super::ward::{floor, Ward, HATCH, POCKET, SCREEN, START};
use crate::core::props::Point;

impl Ward {
    pub(super) fn take(&mut self, k: u16) {
        self.grip = Some((k, self.wrist(k)));
        if k == 4001 && !self.invited { self.invited = true; self.signal(1); }
    }
    pub(super) fn guide(&mut self, at: Point) {
        let Some((k, before)) = self.grip else { return };
        let next = match k {
            4001 => {
                self.purchase = at.x.clamp(START, HATCH);
                Point::new(self.purchase, self.rail(self.purchase) - 10.)
            }
            4003 => {
                let x = at.x.clamp(18., 62.);
                self.purchase = HATCH + 2. * (x - 18.);
                Point::new(x, before.y)
            }
            _ => Point::new(at.x.clamp(-62., 93.), at.y.clamp(338., 420.)),
        };
        self.grip = Some((k, next));
    }
    pub(super) fn let_go(&mut self, cancel: bool) {
        let Some((kind, at)) = self.grip.take() else { return; };
        if cancel { self.purchase = self.x; return; }
        if kind == 4005 {
            self.fasten_at_dock(at);
        } else if self.transfer < 1. && (self.purchase - POCKET).abs() < 7. {
            self.purchase = POCKET;
        }
    }
    fn fasten_at_dock(&mut self, at: Point) {
        let dock = self.dock();
        if dock == 0 || at.distance(self.wrist(4006)) >= 13. {
            self.signal(5);
            return;
        }
        self.route = dock;
        self.purchase = if dock == 1 { HATCH } else { SCREEN };
        self.signal(5 + dock);
    }
    fn fall_back(&mut self) {
        self.grip = None;
        self.transfer = 0.;
        self.tea = (self.tea - 0.22).max(0.07);
        self.splash = 1.;
        self.speed = self.speed.max(7.);
        self.recoil = 1.;
        self.purchase = START;
        self.signal(2);
    }
    fn wheels(&mut self, dt: f32) {
        let grade = (floor(self.x - 8.) - floor(self.x - 10.)) * 0.5;
        let extension = self.purchase - self.x;
        let brake = if self.recoil > 0. { 2.5 } else { 7.9 };
        let force = 17. * extension + grade * extension.abs().min(2.) * 3.3;
        self.speed = (self.speed + dt * (force - brake * self.speed)).clamp(-65., 65.);
        self.x = (self.x + self.speed * dt).clamp(START - 0.8, SCREEN + 0.8);
        if extension.abs() < 0.055 && self.speed.abs() < 0.27 {
            self.x = self.purchase;
            self.speed = 0.;
        }
    }
    fn standing(&mut self, dt: f32) {
        if self.transfer >= 1. { return; }
        if self.x > POCKET + 8. && self.recoil == 0. {
            self.fall_back();
        } else if (self.x - POCKET).abs() < 6. && self.speed.abs() < 3.
            && (self.purchase - POCKET).abs() < 6. && self.recoil == 0. {
            self.transfer = (self.transfer + dt * 0.49).min(1.);
            if self.transfer == 1. { self.signal(4); }
        } else { self.transfer = (self.transfer - dt * 1.4).max(0.); }
    }
    pub(super) fn advance(&mut self, dt: f32) {
        self.splash = (self.splash - dt * 0.63).max(0.);
        if self.route == 0 {
            self.wheels(dt);
            self.standing(dt);
            if self.recoil > 0. && (self.x - START).abs() < 0.8 && self.speed.abs() < 3. {
                self.recoil = 0.; self.signal(3);
            }
        } else {
            self.wheels(dt);
            self.resting = (self.resting + dt * 0.22).min(1.);
            self.answering = (self.answering - dt * 0.34).max(0.);
        }
    }
}
