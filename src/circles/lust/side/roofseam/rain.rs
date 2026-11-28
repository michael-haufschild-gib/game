pub(super) const CELLS: usize = 7;
const RUN: f32 = 3.4;
#[derive(Clone, Copy)]
pub(super) struct Canvas {
    pub(super) setting: f32,
    pub(super) angle: f32,
    pub(super) speed: f32,
    pub(super) belly: f32,
    pub(super) hem: [f32; CELLS],
    pub(super) spill: f32,
    pub(super) landing: f32,
}
impl Canvas {
    pub(super) const fn new() -> Self {
        Self {
            setting: 0.,
            angle: -0.13,
            speed: 0.,
            belly: 0.89,
            hem: [0.; CELLS],
            spill: 0.,
            landing: 0.,
        }
    }
    pub(super) fn tick(&mut self, dt: f32, hand: Option<f32>) {
        let target = hand.unwrap_or(self.setting) * 0.93 - self.belly * 0.16;
        self.speed += ((target - self.angle) * 20. - self.speed * 6.4) * dt;
        self.angle = (self.angle + self.speed * dt).clamp(-1.2, 1.1);
        let caught = ((self.angle - 0.10) / 0.54).clamp(0., 1.);
        let lip = (self.angle.abs() - 0.19).max(0.);
        let overflow = (self.belly - 0.78).max(0.) * 2.8;
        let out = ((0.032 + lip * 1.46) * self.belly.sqrt() + overflow).min(self.belly / dt);
        self.belly = (self.belly + (0.32 - out) * dt).clamp(0., 1.4);
        // A travelling packet must reach the last length before the pool feels it.
        let mut in_rate = out * caught;
        for pocket in &mut self.hem {
            let leaving = *pocket * RUN;
            *pocket += (in_rate - leaving) * dt;
            in_rate = leaving;
        }
        self.landing = in_rate;
        self.spill += ((out * (1. - caught)) - self.spill) * (dt * 3.6);
    }
    pub(super) fn shoulder(&self) -> f32 {
        ((self.belly - 0.12) / 0.6 - self.angle.max(0.) * 0.23).clamp(0., 1.)
    }
}
