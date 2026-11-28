//! A cork float in a vertical guide. Immersed depth sets the displaced
//! volume per unit cross section and thus the upward buoyant acceleration.
const BOTTOM: f32 = 462.0;
const HALF_HEIGHT: f32 = 9.0;
const DRAFT: f32 = 7.2;

pub(crate) struct Float {
    pub(crate) y: f32,
    speed: f32,
}

impl Float {
    pub(crate) fn resting(water: f32) -> Self {
        let y = (Self::surface(water) + DRAFT - HALF_HEIGHT).min(BOTTOM);
        Self { y, speed: 0.0 }
    }

    fn surface(water: f32) -> f32 {
        BOTTOM + HALF_HEIGHT - 108.0 * water
    }

    pub(crate) fn tick(&mut self, dt: f32, water: f32) {
        let wet = (self.y + HALF_HEIGHT - Self::surface(water)).clamp(0.0, 2.0 * HALF_HEIGHT);
        let net_gravity = 375.0 * (1.0 - wet / DRAFT);
        self.speed += (net_gravity - 8.5 * self.speed) * dt;
        self.y += self.speed * dt;
        if self.y >= BOTTOM {
            self.y = BOTTOM;
            self.speed = self.speed.min(0.0);
        }
    }
}
