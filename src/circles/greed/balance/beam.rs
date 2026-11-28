use super::{Balance, Point, frac, xy};

const PIVOT_X: f32 = 473.;
const LEVEL_PAN_Y: f32 = 326.;
const RIM: f32 = 13.;
const DRAWER: f32 = 38.;
const THUMB_CLEARANCE: f32 = 13.5;

fn radius(setting: f32) -> f32 {
    50. + setting * 65.
}

impl Balance {
    pub(super) fn moment(&self) -> f32 {
        let left = radius(self.left) * (2. + 4.2 * f32::from(self.box_on));
        let right = radius(self.right) * (2. + 6. * f32::from(self.bowls_on));
        (left - right + (self.tare - 0.60) * 180.) / 570.
    }

    pub(super) fn pan(&self, right: bool) -> Point {
        let arm = if right { radius(self.right) } else { -radius(self.left) };
        xy(PIVOT_X + arm * self.tilt.cos(), LEVEL_PAN_Y + arm * self.tilt.sin())
    }

    /// The arm setting that hangs a pan at `x` from the beam as it tilts now:
    /// the inverse of `pan`, so a hook set down where it hangs keeps its arm.
    pub(super) fn setting_for(&self, right: bool, x: f32) -> f32 {
        let reach = (x - PIVOT_X) / self.tilt.cos();
        frac(if right { reach } else { -reach }, 50., 115.)
    }

    pub(super) fn load(&self, bowls: bool) -> Point {
        if bowls && !self.bowls_on { return xy(683., 402.); }
        if !bowls && !self.box_on { return xy(290., 405.); }
        let pan = self.pan(bowls);
        let foot = if bowls { 17. } else { 14. };
        xy(pan.x, pan.y + RIM - foot)
    }

    pub(super) fn receives(&self, bowls: bool, at: Point) -> bool {
        let pan = self.pan(bowls);
        // The held load and the open dish each have a breadth. Lowering the
        // piece onto the lip, inside the dish, or onto its near belly seats it.
        let near = xy(pan.x, pan.y + RIM);
        near.distance(at) < 41.
    }

    pub(super) fn drawer(&self) -> f32 {
        if !self.box_on { return 0.; }
        // The beam winds the port runner; its first 2.2 units are slack.
        // A read account catches the open runner at its first retaining tooth.
        let stop = if self.read { THUMB_CLEARANCE } else { 0. };
        (128. * self.tilt.sin() - 2.2).clamp(stop, DRAWER)
    }

    pub(super) fn extension(&self) -> f32 { self.drawer() / DRAWER }

    pub(super) fn accessible(&self) -> bool { self.drawer() >= THUMB_CLEARANCE }

    pub(super) fn thumb(&self) -> Point {
        let chest = self.load(false);
        xy(chest.x - 12. - self.drawer(), chest.y + 7.)
    }

    pub(super) fn matched(&self) -> bool {
        (radius(self.left) - radius(self.right)).abs() <= 4.
    }

    pub(super) fn calibrated(&self) -> bool {
        ((self.tare - 0.60) * 84.).abs() <= 3.
    }

    pub(super) fn settled(&self) -> bool {
        let target = (-self.moment()).clamp(-0.32, 0.32);
        (self.tilt - target).abs() <= 0.009 && self.velocity.abs() <= 0.04
    }

    pub(super) fn advance_beam(&mut self, dt: f32) {
        let moment = self.moment();
        self.roller.step(dt, moment, self.read);
        let target = (-moment).clamp(-0.32, 0.32);
        self.velocity += (38. * (target - self.tilt) - 7.5 * self.velocity) * dt;
        self.tilt = (self.tilt + self.velocity * dt).clamp(-0.34, 0.34);
        if self.adjusting || !self.matched() || !self.calibrated() || !self.settled() {
            return;
        }
        if !self.box_on && !self.bowls_on && self.tilt.abs() < 0.025 {
            self.zeroed = true;
        }
        if self.zeroed && self.box_on && self.bowls_on && self.tilt > 0. {
            self.compared = true;
        }
    }
}
