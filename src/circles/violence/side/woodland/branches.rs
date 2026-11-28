//! Three articulated crowns per working site. The willow bends immediately;
//! the oak carries its axle and the mulberry transmits torque through its tips.
#[derive(Clone, Copy)]
pub(super) struct Grove {
    angle: [f32; 3],
    speed: [f32; 3],
    kick: [f32; 3],
    ahead: [f32; 3],
}
pub(super) const fn site(scene: u32) -> Option<usize> {
    match scene {
        42 => Some(0),
        43 => Some(1),
        45 => Some(2),
        48 => Some(3),
        _ => None,
    }
}
impl Grove {
    pub(super) const fn bare() -> Self {
        Self {
            angle: [0.; 3],
            speed: [0.; 3],
            kick: [0.; 3],
            ahead: [0.; 3],
        }
    }
    pub(super) fn rest(&mut self, held: f32) {
        self.angle = [held, 0., 0.];
    }
    pub(super) fn wake(&mut self, scene: usize, x: f32, force: f32) {
        let roots = [
            [193., 340., 91.],
            [192., 325., 84.],
            [168., 303., 82.],
            [831., 712., 925.],
        ];
        for (i, root) in roots[scene].into_iter().enumerate() {
            let distance = x - root;
            let gain = 1. / (1. + distance.abs() / 115.);
            let impulse = (force.abs() * gain * [0.17, 0.094, 0.13][i]).min(3.0);
            if self.kick[i].abs() < 0.001 {
                self.ahead[i] = (distance.abs() / 710.).min(0.55) + 0.026 * i as f32;
            }
            self.kick[i] = (self.kick[i] + impulse * distance.signum()).clamp(-3.5, 3.5);
        }
    }
    pub(super) fn step(&mut self, dt: f32, hold: f32) {
        for i in 0..3 {
            self.ahead[i] = (self.ahead[i] - dt).max(0.);
            if self.ahead[i] == 0. {
                self.speed[i] += self.kick[i];
                self.kick[i] = 0.;
            }
            let rest = if i == 0 { hold } else { 0. };
            let accel =
                [19., 8., 13.][i] * (rest - self.angle[i]) - [4.6, 2.7, 3.5][i] * self.speed[i];
            self.speed[i] += accel * dt;
            self.angle[i] = (self.angle[i] + self.speed[i] * dt).clamp(-0.61, 0.61);
        }
    }
    pub(super) const fn angle(self, i: usize) -> f32 {
        self.angle[i]
    }
    pub(super) const fn velocity(self, i: usize) -> f32 {
        self.speed[i]
    }
}
