pub(super) const START: f32 = 523.;
pub(super) const LOWER: f32 = 993.;
pub(crate) const HALF: f32 = 43.;
pub(super) const CRADLE: f32 = 808.;
pub(crate) const BASE: f32 = 30. * 960.;
const WIDTH: f32 = LOWER - START;
#[derive(Clone, Copy)]
pub(super) struct Hull {
    pub(super) x: f32,
    pub(super) vx: f32,
    pub(super) sink: f32,
    pub(super) vy: f32,
    pub(super) roll: f32,
    pub(super) omega: f32,
    pub(super) flow: f32,
}
impl Hull {
    pub(super) const fn new() -> Self {
        Self {
            x: START,
            vx: 0.,
            sink: 0.,
            vy: 0.,
            roll: 0.,
            omega: 0.,
            flow: 0.55,
        }
    }
    pub(super) fn level(self) -> f32 {
        let t = ((self.x - START) / WIDTH).clamp(0., 1.);
        394. + 46. * t * t * (3. - 2. * t)
    }
    pub(super) fn deck(self, x: f32) -> f32 {
        self.level() + self.sink - 8. + (x - self.x).clamp(-HALF, HALF) * self.roll
    }
    pub(super) fn hood(self) -> f32 {
        self.x + 4. + self.roll * 21.
    }
    pub(super) fn yaw(self) -> f32 {
        let bend = (self.x - START) / WIDTH;
        0.32 + (bend * std::f32::consts::PI).sin() * 0.74 + self.vx * 0.0013
    }
    pub(super) fn tick(&mut self, dt: f32, warp: f32, mass: f32, moment: f32) {
        let leash = START + WIDTH * warp;
        let water = self.flow * (0.45 + 0.4 * ((self.x - START) / 97.).sin());
        let drive = (leash - self.x) * 4.7 + water * 5. - self.vx * (3.05 + mass * 0.12);
        self.vx = (self.vx + drive * dt).clamp(-152., 152.);
        self.x = (self.x + self.vx * dt).clamp(START, LOWER);
        if (self.x == START && self.vx < 0.) || (self.x == LOWER && self.vx > 0.) {
            self.vx = 0.;
        }
        let (lift, heel) = super::water::support(self.x);
        self.vy += ((mass * 4.3 + lift - self.sink) * 13. - self.vy * 4.4) * dt;
        self.sink = (self.sink + self.vy * dt).clamp(-2., 19.);
        self.omega += ((moment * 0.0021 + heel + self.vx * 0.00010 - self.roll) * 12.
            - self.omega * 4.8)
            * dt;
        self.roll = (self.roll + self.omega * dt).clamp(-0.16, 0.16);
    }
}
