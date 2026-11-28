#[derive(Clone, Copy, PartialEq)]
pub(super) struct Bench {
    pub(super) chain: f32,
    pub(super) axle: f32,
    pub(super) velocity: f32,
    pub(super) credit: bool,
    pub(super) falling: f32,
    pub(super) blank: bool,
    pub(super) shoe: bool,
    pub(super) turn: f32,
    pub(super) tag: bool,
    pub(super) pegs: [f32; 2],
    pub(super) slide: f32,
    pub(super) stud: bool,
    pub(super) stool: bool,
}
impl Bench {
    pub(super) const fn first() -> Self {
        Self {
            chain: 0.86,
            axle: 0.86,
            velocity: 0.,
            credit: false,
            falling: 0.,
            blank: false,
            shoe: false,
            turn: 0.,
            tag: false,
            pegs: [1.; 2],
            slide: 0.,
            stud: false,
            stool: false,
        }
    }
    pub(super) fn broadside(self) -> bool {
        self.shoe && self.turn > 0.82
    }
    pub(super) fn seat_x(self) -> f32 {
        812. + 111. * self.axle + self.slide * 50.
    }
    pub(super) fn seat_y(self) -> f32 {
        340. + 114. * self.axle + self.slide * 46.
    }
    pub(super) fn drive(&mut self, dt: f32) {
        if !self.shoe {
            self.velocity += ((self.chain - self.axle) * 22. - self.velocity * 7.) * dt;
            self.axle = (self.axle + self.velocity * dt).clamp(0., 1.);
        }
        if self.falling > 0. || (self.credit && self.axle < 0.14) {
            self.falling = (self.falling + (0.35 + self.falling * 2.8) * dt).min(1.);
        }
    }
    pub(super) fn rest(&mut self, fit: bool) {
        if self.tag || self.turn > 0.05 {
            return;
        }
        if fit && (self.axle - 0.5).abs() < 0.085 && self.velocity.abs() < 0.09 {
            self.shoe = true;
            self.velocity = 0.;
            self.chain = self.axle;
        } else if !fit {
            self.shoe = false;
        }
    }
    pub(super) fn carry(&mut self, value: f32) {
        if !self.tag || self.stud {
            return;
        }
        let lower = self.pegs.iter().all(|&p| p < 0.13);
        let backed = self.pegs.iter().all(|&p| p > 0.87);
        let min = if backed { -1. } else { -0.18 };
        let max = if lower { 1. } else { 0.23 };
        self.slide = value.clamp(min, max);
    }
    pub(super) fn fitting(self) -> u8 {
        if self.stool {
            return 0;
        }
        if self.slide < -0.83 && self.stud {
            1
        } else if self.slide > 0.86 && self.pegs.iter().all(|&p| p < 0.13) {
            2
        } else {
            0
        }
    }
}
