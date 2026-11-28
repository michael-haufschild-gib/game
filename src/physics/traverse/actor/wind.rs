use super::{Actor, Mode};
use crate::circles::lust::side::windwalk::mechanics::body_air;

impl Actor {
    pub(in crate::physics::traverse) fn brace(&self) -> f32 {
        if self.mode as u8 > Mode::Run as u8 {
            return 0.;
        }
        -body_air(self.x, self.y) / 18.
    }
    pub(super) fn wind_velocity(&self, dt: f32, desired: f32, acc: f32) -> f32 {
        let air = body_air(self.x, self.y);
        if air == 0. {
            return self.vx + (desired - self.vx).clamp(-acc * dt, acc * dt);
        }
        let flying = matches!(self.mode, Mode::Rise | Mode::Fall);
        if !flying && desired == 0. {
            return 0.;
        }
        let gain = if flying { 3.2 } else { 9. };
        let drive = ((desired - self.vx) * gain).clamp(-acc, acc);
        let relative = air - self.vx / 14.;
        // A braced body presents less area. Free flight has no rail or foothold.
        let drag = relative * relative.abs() * if flying { 0.90 } else { 0.62 };
        self.vx + (drive + drag) * dt
    }
}
