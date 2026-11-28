use super::{Point, felt, p};

pub(super) const CORNER: Point = p(674., 380.);
pub(super) const PEG: Point = p(632., 352.);

#[derive(Clone)]
pub(super) struct Leaf {
    pub(super) wet: f32,
    pub(super) pad_water: f32,
    pub(super) pad: Point,
    pub(super) pinned: bool,
    pub(super) peel: f32,
    pub(super) tent: f32,
}

impl Default for Leaf {
    fn default() -> Self {
        Self {
            wet: 0., pad_water: 1., pad: felt::LIP, pinned: false,
            peel: 0., tent: 0.,
        }
    }
}

impl Leaf {
    pub(super) fn fed(&self) -> bool { self.pad.distance(felt::SEAM) < 0.01 }

    pub(super) fn corner(&self) -> Point {
        p(CORNER.x - 42. * self.peel - 4. * self.tent, CORNER.y - 28. * self.peel - 10. * self.tent)
    }

    pub(super) fn pull(&mut self, at: Point) {
        if self.pinned && at.distance(PEG) <= 5. { return; }
        self.pinned = false;
        let dx = PEG.x - CORNER.x;
        let dy = PEG.y - CORNER.y;
        let pull = (((at.x - CORNER.x) * dx + (at.y - CORNER.y) * dy) / (dx * dx + dy * dy)).clamp(0., 1.);
        // The dry bond bends the pair together. Softened size lets the top
        // leaf turn back separately and disclose the ground sheet.
        let soft = ((self.wet - 0.16) / 0.5).clamp(0., 1.);
        self.peel = pull * soft;
        self.tent = (pull * 2.4).min(1.) * (1. - soft);
    }

    pub(super) fn let_go(&mut self, at: Point) {
        self.pull(at);
        if at.distance(PEG) < 9. && self.peel > 0.90 {
            self.peel = 1.;
            self.tent = 0.;
            self.pinned = true;
        }
    }

    pub(super) fn tick(&mut self, dt: f32, grip: Option<u32>) {
        if self.fed() || (grip == Some(6) && self.pad.distance(CORNER) <= 5.) {
            // Darcy uptake slows with the growing wet path. The felt has
            // twice the water capacity of the thin pasted margin.
            let take = (dt * 0.31 * self.pad_water / (0.12 + self.wet))
                .min(1. - self.wet).min(2. * self.pad_water);
            self.wet += take;
            self.pad_water -= take * 0.5;
        } else {
            self.wet *= (-0.012 * dt).exp();
            if felt::in_water(self.pad) {
                self.pad_water += (1. - self.pad_water) * (1. - (-1.6 * dt).exp());
            }
        }
        if grip != Some(2) && !self.pinned {
            let release = (-dt * 5.4).exp();
            self.tent *= release;
            self.peel *= release;
        }
    }
}
