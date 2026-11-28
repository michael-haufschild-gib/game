//! Two porters push a brass drum on the road behind the weighhouse.
//! The common drive comes from the loads and working radii of the two pans.
#[derive(Clone, Copy, Default)]
pub(super) struct Roller {
    pub(super) travel: f32,
    pub(super) speed: f32,
}

impl Roller {
    pub(super) fn read(travel: f32, speed: f32) -> Option<Self> {
        ((-46.0..=46.0).contains(&travel) && (-32.0..=32.0).contains(&speed))
            .then_some(Self { travel, speed })
    }

    pub(super) fn step(&mut self, dt: f32, moment: f32, brake: bool) {
        if brake {
            self.speed = 0.0;
            return;
        }
        // A solid rolling drum accelerates as mass + I/r² = 1.5 mass.
        // A hanging counter-rope takes increasing load as it pays out.
        let pull = moment * 39.0 - self.travel * 0.38 - 0.85;
        let resistance = self.speed * 1.05;
        let friction = if self.speed.abs() < 0.015 {
            pull.clamp(-0.9, 0.9)
        } else {
            0.8 * self.speed.signum()
        };
        self.speed = (self.speed + dt * (pull - resistance - friction) / 1.5).clamp(-32.0, 32.0);
        let next = self.travel + self.speed * dt;
        self.travel = next.clamp(-46.0, 46.0);
        if self.travel != next {
            self.speed = 0.0;
        }
    }
}
