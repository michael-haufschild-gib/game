use super::path::{LENGTH, LIP, cock, duck, floor};

#[derive(Clone, Copy)]
pub(super) struct Wash {
    pub(super) flow: f32,
    pub(super) caught: f32,
    pub(super) grit: f32,
    pub(super) silt: f32,
    pub(super) bearing: bool,
    pub(super) secured: bool,
}
impl Wash {
    pub(super) fn level(self) -> f32 {
        429. - 5. * self.flow
    }
}

#[derive(Clone, Copy, PartialEq)]
pub(super) struct Board {
    pub(super) wedge: f32,
    pub(super) bypass: f32,
    pub(super) angle: f32,
    pub(super) speed: f32,
    pub(super) stain: f32,
    pub(super) film: f32,
    pub(super) toe: f32,
    pub(super) attempts: u8,
}
impl Board {
    pub(super) const fn ready() -> Self {
        Self {
            wedge: 0.12,
            bypass: 0.18,
            angle: 0.07,
            speed: 0.,
            stain: 0.,
            film: 0.,
            toe: 0.,
            attempts: 0,
        }
    }
    pub(super) fn end(self) -> f32 {
        413. + LENGTH * self.angle.sin()
    }
    pub(super) fn seated(self, w: Wash) -> f32 {
        self.wedge.max(if w.bearing { 0.94 } else { 0. })
    }
    pub(super) fn wet(&mut self, dt: f32, w: Wash) {
        let submerged = ((self.end() - w.level() + 2.) / 6.).clamp(0., 1.);
        let feed = w.flow * (1. - self.bypass) * (1. - 0.64 * w.caught);
        let stirred = w.silt * 0.43 + w.flow * w.grit * 0.24;
        let grey = feed * (0.20 + w.grit * 0.80) + submerged * stirred;
        self.film = (self.film
            + dt * (feed + submerged * 0.24 - self.film * (0.14 + w.flow * self.bypass)))
            .clamp(0., 1.);
        self.stain = (self.stain + dt * grey * (1. - self.stain) * 0.9).min(1.);
    }
    pub(super) fn load(&mut self, dt: f32, w: Wash) {
        let pad = self.seated(w);
        let stop = 0.244 - 0.24 * pad;
        let heel = (self.angle - stop).max(0.) * (18. + 240. * pad * pad);
        let torque = 3.2 + 4.0 * self.toe - 12. * self.angle - heel - 8.8 * self.speed;
        self.speed = (self.speed + torque * dt).clamp(-1.4, 1.4);
        self.angle = (self.angle + self.speed * dt).clamp(-0.04, 0.45);
        self.wet(dt, w);
    }
}

pub(super) fn beam(site: u8, x: f32, f: f32, angle: f32) -> [f32; 3] {
    let shoulder = floor(x) - 46. + duck(x) * 0.53;
    let carry = cock(x);
    match site {
        0 => [x + 29., floor(x) - 1., 0.],
        1 => {
            let up = ((f - 0.32) / 0.68).clamp(0., 1.);
            [x + 29. - up * 19., floor(x) - 1. - up * 45., carry * up]
        }
        2 | 6 => [x + 10., shoulder, carry],
        3 => [
            x + 10. + f * (LENGTH / 2. - 10.),
            shoulder + f * (415. - shoulder),
            carry + (angle - carry) * f,
        ],
        5 => {
            let u = ((f - 0.62) / 0.38).clamp(0., 1.);
            let a = LIP + LENGTH / 2. * angle.cos();
            let b = 413. + LENGTH / 2. * angle.sin();
            [
                a + (x + 10. - a) * u,
                b + (shoulder - b) * u,
                angle + (carry - angle) * u,
            ]
        }
        7 | 8 => {
            let u = if site == 8 { 1. } else { f };
            [
                x + 10. + u * 4.,
                shoulder + (floor(x) - 3. - shoulder) * u,
                if site == 8 {
                    -0.065 * f
                } else {
                    carry * (1. - u)
                },
            ]
        }
        _ => [
            LIP + LENGTH / 2. * angle.cos(),
            413. + LENGTH / 2. * angle.sin(),
            angle,
        ],
    }
}
