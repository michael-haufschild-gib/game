use super::bench::Bench;
use crate::core::props::Point;
#[derive(Clone, Copy, PartialEq)]
pub(super) struct Crossing {
    pub(super) trial: f32,
    pub(super) angle: f32,
    pub(super) rate: f32,
    pub(super) slip: f32,
    pub(super) slide_speed: f32,
    pub(super) peak: bool,
    pub(super) missed: bool,
    pub(super) ending: u8,
    pub(super) laundry: f32,
}
fn unit(n: f32) -> f32 {
    n.clamp(0., 1.)
}
fn ease(v: f32) -> f32 {
    let t = unit(v);
    t * t * (3. - 2. * t)
}
impl Crossing {
    pub(super) const fn waiting() -> Self {
        Self {
            trial: 0.,
            angle: 0.,
            rate: 0.,
            slip: 0.,
            slide_speed: 0.,
            peak: false,
            missed: false,
            ending: 0,
            laundry: 0.,
        }
    }
    pub(super) fn busy(self) -> bool {
        self.trial > 0. && self.ending == 0
    }
    pub(super) fn stroke(&mut self, b: Bench) {
        if !(b.tag || b.credit && b.stool) || self.busy() || self.ending > 0 {
            return;
        }
        *self = Self::waiting();
        self.trial = 0.001;
    }
    pub(super) fn sit(self) -> f32 {
        let rise = if self.missed {
            ease((self.trial - 0.60) / 0.19)
        } else {
            0.
        };
        ease((self.trial - 0.32) / 0.19) * (1. - rise)
    }
    pub(super) fn walk(self) -> f32 {
        if self.trial <= 0. {
            0.
        } else if self.ending > 0 {
            1.
        } else if self.missed {
            1. - ease((self.trial - 0.61) / 0.33)
        } else {
            ease(self.trial / 0.32)
        }
    }
    pub(super) fn position(self, b: Bench) -> Point {
        let t = self.walk();
        let seat = if b.stool {
            super::fixtures::STOOL_BAY
        } else {
            Point::new(b.seat_x(), b.seat_y())
        };
        Point::new(
            942. + (seat.x + self.slip - 942.) * t,
            481. + (seat.y + 25. - 481.) * t,
        )
    }
    pub(super) fn friend(self, b: Bench) -> Point {
        let factor = if self.missed {
            0.
        } else {
            ease((self.trial - 0.56) / 0.27) * (1. - ease(self.laundry))
        };
        let x = b.seat_x() + 16.;
        Point::new(
            951. + (x - 951.) * factor,
            481. + (b.seat_y() + 25. - 481.) * factor,
        )
    }
    pub(super) fn palm(self, b: Bench) -> Point {
        let at = self.position(b);
        let factor = ease((self.trial - 0.75) / 0.18);
        Point::new(at.x + 7. + factor * 7., at.y - 33. + self.sit() * 5.)
    }
    pub(super) fn returned(self, b: Bench) -> bool {
        if self.ending != 0 {
            return true;
        }
        let irene = self.friend(b);
        let wrist = Point::new(irene.x - 4., irene.y - 32.);
        self.peak && !self.missed && self.trial >= 0.94 && wrist.distance(self.palm(b)) < 8.
    }
    pub(super) fn drive(&mut self, b: Bench, dt: f32) {
        if self.ending > 0 {
            if self.ending == 1 {
                self.laundry = (self.laundry + dt * 0.37).min(1.);
            }
            self.rate += (-self.angle * 26. - self.rate * 6.) * dt;
            self.angle += self.rate * dt;
            return;
        }
        if !self.busy() {
            return;
        }
        self.trial = (self.trial + dt * 0.14).min(1.);
        let human = self.sit();
        let transfer = ease((self.trial - 0.40) / 0.16) * (1. - ease((self.trial - 0.67) / 0.16));
        self.rate += ((transfer * 0.155 - self.angle) * 26. - self.rate * 6.) * dt;
        self.angle += self.rate * dt;
        self.peak |= self.angle > 0.095 && human > 0.88;
        self.under_load(b, dt);
        if self.trial >= 1. {
            if self.returned(b) && b.fitting() != 0 {
                self.ending = b.fitting();
            } else {
                *self = Self {
                    missed: true,
                    ..Self::waiting()
                };
            }
        }
    }
    fn under_load(&mut self, b: Bench, dt: f32) {
        if self.missed && self.trial > 0.70 {
            self.slide_speed += (-self.slip * 27. - self.slide_speed * 8.) * dt;
            self.slip = (self.slip + self.slide_speed * dt).max(0.);
            return;
        }
        let friction = 0.026 * self.angle.cos();
        let downhill = (self.angle.sin() - friction).max(0.) * 430. * self.sit();
        let (stiffness, damping) = match b.fitting() {
            1 => (140., 22.),
            2 => (180., 25.),
            _ => (0., 2.1),
        };
        self.slide_speed += (downhill - stiffness * self.slip - self.slide_speed * damping) * dt;
        self.slip = (self.slip + self.slide_speed * dt).clamp(0., 18.);
        self.missed |= self.slip > 5.;
    }
}
