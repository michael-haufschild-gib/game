use super::cargo::Cargo;

pub(super) const WIDTH: usize = 19;
#[derive(Clone, Copy, PartialEq)]
pub(super) struct Rig {
    pub(super) reel: f32,
    pub(super) seen: u8,
    pub(super) stayed: bool,
    pub(super) lift: f32,
    pub(super) cargo: Cargo,
    pub(super) stroke: f32,
    pub(super) tip: f32,
    pub(super) failed: bool,
    pub(super) ending: u8,
    pub(super) witness: bool,
    pub(super) offered: bool,
    pub(super) tip_rate: f32,
    pub(super) coiled: f32,
}
impl Rig {
    pub(super) const fn first() -> Self {
        Self {
            reel: 0.,
            seen: 0,
            stayed: false,
            lift: 0.,
            cargo: Cargo::first(),
            stroke: 0.,
            tip: 0.,
            failed: false,
            ending: 0,
            witness: false,
            offered: false,
            tip_rate: 0.,
            coiled: 0.,
        }
    }
    pub(super) fn historical(self) -> [f32; 4] {
        let t = self.reel;
        let shift = (t * 1.55).min(1.);
        let heel = (3. + shift * 8.).to_radians();
        let blade = (t * 1.20).min(1.);
        let wash = 3.1 * heel.cos();
        [
            wash - 36. * heel.sin(),
            wash + 36. * heel.sin(),
            blade,
            (t * 1.34).min(0.84),
        ]
    }
    pub(super) fn look(&mut self, bit: u8, light: bool) {
        let [near, far, blade, _] = self.historical();
        if blade >= 0.999 && near < 0. && far > 7. && light {
            self.seen |= bit;
        }
    }
    pub(super) fn drive(&mut self, dt: f32, target: f32) {
        self.lift += (target - self.lift) * (1. - (-dt * 5.).exp());
        self.cargo.drive(dt, self.lift);
        if self.ending != 0 {
            self.coiled = (self.coiled + dt * 0.34).min(1.);
            return;
        }
        if !self.offered {
            return;
        }
        self.stroke = (self.stroke + dt * 0.29).min(1.);
        let route = self.cargo.route(self.lift);
        if self.stroke > 0.34 && route == 0 {
            self.failed = true;
            self.load_lid(dt);
        }
        if self.stroke < 1. {
            return;
        }
        self.offered = false;
        if self.failed {
            self.stroke = 0.;
        } else {
            self.ending = route;
        }
    }
    fn load_lid(&mut self, dt: f32) {
        let (pivot, hand) = match self.cargo.bearings() {
            1 => (164., self.cargo.lid + 28.),
            2 => (219., self.cargo.lid - 28.),
            _ => return,
        };
        let mass = (self.stroke - 0.34).clamp(0., 0.32) / 0.32;
        let torque = (hand - pivot) * mass * 0.37 * self.tip.cos();
        self.tip_rate += (torque - 4.1 * self.tip_rate) * dt;
        let angle = self.tip + self.tip_rate * dt;
        self.tip = angle.clamp(-0.30, 0.30);
        if self.tip != angle {
            self.tip_rate = 0.;
        }
    }
    pub(super) fn offer(&mut self) {
        self.offered = true;
        self.stroke = 0.;
        self.tip = 0.;
        self.tip_rate = 0.;
        self.failed = false;
    }
}
