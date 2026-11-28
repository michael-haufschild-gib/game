use std::f32::consts::FRAC_PI_2;

#[derive(Clone, Copy, PartialEq)]
pub(super) struct Cargo {
    pub(super) handle: f32,
    pub(super) purchase: f32,
    pub(super) turn: f32,
    pub(super) speed: f32,
    pub(super) pin: bool,
    pub(super) lid: f32,
    pub(super) bruised: bool,
}
impl Cargo {
    pub(super) const fn first() -> Self {
        Self {
            handle: 1.,
            purchase: 0.,
            turn: 0.,
            speed: 0.,
            pin: false,
            lid: 0.,
            bruised: false,
        }
    }
    // In plan the timber cheek is 50 units off the pivot. The outer corner of
    // the sliding handle follows the same rigid rotation as the chest.
    fn reach(self, turn: f32) -> f32 {
        let a = turn * FRAC_PI_2;
        (32. + 37. * self.handle) * a.sin() + 13. * a.cos()
    }
    fn contact(self, low: f32, high: f32) -> f32 {
        let (mut a, mut b) = (low, high);
        for _ in 0..13 {
            let mid = (a + b) * 0.5;
            if self.reach(mid) < 50. {
                a = mid;
            } else {
                b = mid;
            }
        }
        a
    }
    pub(super) fn drive(&mut self, dt: f32, lift: f32) {
        let target = self.purchase.min(lift);
        self.speed += ((target - self.turn) * 36. - self.speed * 7.) * dt;
        let next = (self.turn + self.speed * dt).clamp(0., 1.);
        if next > self.turn && self.reach(next) >= 50. {
            self.turn = self.contact(self.turn, next);
            if self.speed > 0.08 {
                self.bruised = true;
            }
            self.speed *= -0.31;
            self.purchase = (self.turn - 0.07).max(0.);
        } else {
            self.turn = next;
        }
        if (target - self.turn).abs() < 0.0002 && self.speed.abs() < 0.005 {
            self.turn = target;
            self.speed = 0.;
        }
    }
    pub(super) fn ship(&mut self, asked: f32) {
        let a = self.turn * FRAC_PI_2;
        let free = ((50. - 13. * a.cos()) / a.sin().max(0.001) - 32.) / 37.;
        self.handle = asked.clamp(0., free.clamp(0., 1.));
    }
    pub(super) fn bearings(self) -> u8 {
        if self.lid == 0. {
            return 0;
        }
        let half = 35.;
        let on = |x: f32| (self.lid - x).abs() <= half;
        u8::from(on(164.)) | (u8::from(on(219.)) << 1)
    }
    pub(super) fn route(self, lift: f32) -> u8 {
        if lift < 0.94 {
            return 0;
        }
        if self.turn > 0.93 && self.lid == 0. {
            return 1;
        }
        if self.bearings() == 3 && self.turn < 0.09 {
            return 2;
        }
        0
    }
    pub(super) fn valid(self) -> bool {
        let moving = [self.handle, self.purchase, self.turn]
            .into_iter()
            .all(crate::core::checkpoint::unit)
            && self.speed.abs() <= 5.
            && self.reach(self.turn) < 50.04;
        let cover = self.lid == 0.
            || (self.pin && (139. ..=227.).contains(&self.lid) && self.purchase <= 0.09);
        moving && cover
    }
}
