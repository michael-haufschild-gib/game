use super::{Actor, GRAVITY, HAND_REACH, JUMP, Kind, MIN_X, Mode, terrain};

impl Actor {
    pub(super) fn can_jump_to_lip(&self, top: f32) -> bool {
        matches!(self.mode, Mode::Walk | Mode::Run | Mode::Idle)
            && terrain::ceiling(self.x).is_none()
            && self.y - top < HAND_REACH + JUMP * JUMP / (2.0 * GRAVITY) - 1.0
    }

    pub(super) fn climb(&mut self, dt: f32) {
        if (self.target - self.x).abs() < 0.03 {
            self.mode = Mode::Hang;
            self.vy = 0.0;
            return;
        }
        if (self.target - self.anchor) * self.facing < -2.0 {
            self.mode = Mode::Fall;
            self.vy = 0.0;
            return;
        }
        self.grip_age += dt;
        if self.grip_age < 0.18 {
            return;
        }
        self.mode = Mode::Climb;
        self.vy = if self.pace == 2 { -47.0 } else { -69.0 };
        self.y = (self.y + self.vy * dt).max(self.top);
        if self.y <= self.top + 0.01 {
            self.x = (self.anchor + 0.25 * self.facing).clamp(MIN_X, self.limit);
            self.y = self.footing(self.x).height(self.x);
            self.vy = 0.0;
            self.mode = Mode::Idle;
        }
    }

    pub(super) fn swim(&mut self, dt: f32) {
        let next = self.steer(dt, 0.62, 110.0);
        let blocked = self.wall(next);
        if self.mode == Mode::Hang {
            return;
        }
        if !blocked {
            self.x = next;
        }
        let water = terrain::sample(self.x);
        if water.kind != Kind::Pool {
            self.mode = Mode::Fall;
            return;
        }
        self.float(water, dt);
    }
}
