use super::{Actor, GRAVITY, HAND_REACH, JUMP, Kind, Mode, WALL_STEP, terrain};

impl Actor {
    pub(super) fn wall(&mut self, next: f32) -> bool {
        if next == self.x {
            return false;
        }
        if self.crossing_rail(next) {
            return true;
        }
        let dir = (next - self.x).signum();
        let from = self.footing(self.x);
        let into = self.footing(next);
        let top = into.height(next);
        if self.y - top <= WALL_STEP {
            return false;
        }
        let edge = if dir > 0.0 { from.right } else { from.left };
        self.vx = 0.0;
        if self.y - top <= HAND_REACH || terrain::ladder_at(edge) {
            self.mode = Mode::Hang;
            self.anchor = edge;
            self.top = top;
            self.facing = dir;
            self.grip_age = 0.0;
            self.vy = 0.0;
        } else if self.can_jump_to_lip(top) {
            self.mode = Mode::Rise;
            self.vy = -JUMP;
        }
        true
    }

    pub(super) fn air(&mut self, dt: f32) {
        let next = self.steer(dt, 1.0, 245.0);
        if self.wall(next) && self.mode == Mode::Hang {
            return;
        }
        let head_clear = terrain::ceiling(next).is_none_or(|bottom| self.y - 37.0 >= bottom);
        if head_clear && self.y <= terrain::sample(next).height(next) + WALL_STEP {
            self.x = next;
        }
        self.vy += GRAVITY * dt;
        self.y += self.vy * dt;
        let surface = self.footing(self.x);
        if surface.kind == Kind::Pool && self.y >= self.line(surface) + 4.0 {
            self.mode = Mode::Swim;
            return;
        }
        let floor = surface.height(self.x);
        if self.vy >= 0.0 && self.y >= floor {
            self.y = floor;
            self.vy = 0.0;
            self.mode = Mode::Idle;
        } else {
            self.mode = if self.vy < 0.0 {
                Mode::Rise
            } else {
                Mode::Fall
            };
        }
    }
}
