//! The toe board rotates about the near nail. Gravity keeps the glass upright
//! until the relative motion brings it up against the brass rim.
#[derive(Clone, Copy, Default)]
pub(super) struct Stand {
    pub angle: f32,
    angular_speed: f32,
    pub glass: f32,
    glass_speed: f32,
    pub strikes: u32,
    pub impulse: f32,
}
pub(super) const PIVOT: f32 = 849.;
pub(super) const TOE: f32 = 885.;
pub(super) fn lever(x: f32, y: f32) -> f32 {
    if !(PIVOT..=TOE).contains(&x) || !(419. ..=432.).contains(&y) {
        return 0.;
    }
    ((x - PIVOT) / 24.).min(1.)
}
impl Stand {
    pub(super) fn advance(&mut self, dt: f32, weight: f32, muffled: bool) -> bool {
        let force = 80. * (0.145 * weight.min(1.3) - self.angle);
        self.angular_speed += dt * (force - 12. * self.angular_speed);
        self.angle += dt * self.angular_speed;
        let swing = if muffled { 0. } else { -self.angle };
        self.glass_speed += dt * (112. * (swing - self.glass) - 9. * self.glass_speed);
        self.glass += dt * self.glass_speed;
        if self.glass > -0.066 {
            return false;
        }
        self.glass = -0.066;
        let blow = (-self.glass_speed).max(0.);
        self.glass_speed = 0.12 * blow;
        if blow < 0.13 || muffled {
            return false;
        }
        self.strikes = self.strikes.wrapping_add(1);
        self.impulse = blow.min(1.);
        true
    }
}
