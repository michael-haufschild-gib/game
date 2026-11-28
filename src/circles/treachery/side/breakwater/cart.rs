use super::ice::{DECK, leaf};
use super::yard::{FAR, Foot, HOME, Yard};
impl Yard {
    pub(super) fn cart(&mut self, dt: f32, silvio: &Foot) -> bool {
        if self.net() && self.salvage == 2 && self.tow == 0 && self.top > DECK {
            self.top = (self.top - 55. * dt).max(DECK);
            self.fall = 0.;
            return false;
        }
        let stuck = self.net() && self.salvage < 2;
        let goal = if self.route != 0 {
            FAR - 10.
        } else if stuck {
            self.sledge
        } else if self.tow == 0 {
            HOME
        } else {
            silvio.x - 10.
        };
        self.sledge += (goal.clamp(HOME, FAR - 10.) - self.sledge).clamp(-115. * dt, 115. * dt);
        let mut surface = self.sheets.floor(self.sledge, self.cover) - self.lift() * 8.;
        if self.net() && self.salvage == 2 && (self.tow == 0 || self.lift() > 0.74) {
            surface = DECK - self.lift() * 8.;
        }
        self.touch_down(dt, surface)
    }
    fn touch_down(&mut self, dt: f32, surface: f32) -> bool {
        self.fall += 565. * dt;
        self.top += self.fall * dt;
        let impact = self.top >= surface
            && self.fall > 80.
            && self.net()
            && leaf(self.sledge).is_some_and(|(i, _)| i == 1)
            && !self.glass;
        if self.top >= surface {
            self.top = surface;
            self.fall = 0.;
        }
        if impact {
            self.glass = true;
        }
        impact
    }
}
