use super::DT;

#[derive(Clone, Copy)]
pub(super) struct Gas {
    pub(super) x: f32,
    pub(super) y: f32,
    pub(super) heat: f32,
    pub(super) fuel: f32,
    pub(super) up: f32,
    pub(super) vx: f32,
    pub(super) age: f32,
    pub(super) amount: f32,
    pub(super) curl: f32,
}

impl Gas {
    pub(super) const EMPTY: Self = Self {
        x: 0.,
        y: 0.,
        heat: 0.,
        fuel: 0.,
        up: 0.,
        vx: 0.,
        age: 0.,
        amount: 0.,
        curl: 0.,
    };

    pub(super) fn fresh(bed: f32, draft: f32, eddy: f32, noise: &mut Noise) -> Self {
        let seam = (noise.unit() * 3.) as u32;
        let width = 0.065 + bed * 0.07;
        Self {
            x: 0.32 + seam as f32 * 0.17 + width * (noise.unit() - 0.5),
            y: 0.89 + noise.unit() * 0.048,
            heat: 0.30 + bed * 0.57,
            fuel: bed * (0.44 + 0.36 * noise.unit()),
            amount: bed * (0.73 + 0.44 * noise.unit()),
            up: 0.12 + 0.13 * bed,
            vx: draft * 0.11 + eddy,
            age: 0.,
            curl: eddy + (noise.unit() - 0.5) * 0.23,
        }
    }

    pub(super) fn advance(&mut self, draft: f32) {
        if self.amount == 0. {
            return;
        }
        self.age += DT;
        let mixing = 2.15 + draft.abs() * 1.3 + self.up * 0.42;
        let burnt = self.fuel * mixing * DT;
        self.fuel -= burnt;
        self.heat += 1.65 * burnt - self.heat * (0.49 + 0.43 * self.heat) * DT;
        self.up += (0.12 + 0.97 * self.heat - self.up) * 2.7 * DT;
        let turn = self.curl * (1. - self.age * 1.55);
        self.vx += (draft * 0.57 + turn - self.vx) * 2.9 * DT;
        self.x += self.vx * DT;
        self.y -= self.up * DT;
        if self.y < -0.22 || self.age >= 1.9 || self.heat < 0.20 {
            self.amount = 0.;
        }
    }
}

pub(super) struct Noise(pub(super) u32);
impl Noise {
    pub(super) fn unit(&mut self) -> f32 {
        self.0 = self.0.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        (self.0 >> 8) as f32 * (1. / 16_777_216.)
    }
}
