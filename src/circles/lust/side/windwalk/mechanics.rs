//! A sail and bridge leaf turn on one common shaft. The net is a separate floor.
pub(crate) const HINGE: f32 = 10. * 960. + 870.;
pub(crate) const LENGTH: f32 = 186.;
pub(crate) const SILL: f32 = 359.;
const STOP: f32 = 1.14;

#[derive(Clone, Copy)]
pub(super) struct Wing {
    pub(super) reef: f32,
    pub(super) angle: f32,
    pub(super) speed: f32,
}
impl Wing {
    pub(super) const fn open() -> Self {
        Self {
            reef: 0.,
            angle: 0.89,
            speed: 0.,
        }
    }
    pub(super) fn end(self) -> (f32, f32) {
        (
            HINGE + LENGTH * self.angle.cos(),
            SILL - LENGTH * self.angle.sin(),
        )
    }
    pub(super) fn draft(self) -> f32 {
        18. * (1. - 0.66 * self.reef)
    }
    pub(super) fn sheet_tension(self) -> f32 {
        (self.draft() / 18.).powi(2) * (1. - 0.86 * self.reef) * self.angle.cos().powi(2)
    }
    pub(super) fn step(&mut self, dt: f32, boots: [Option<f32>; 5]) {
        let cosine = self.angle.cos();
        let sail = 3.8 * self.sheet_tension();
        let weight = boots
            .into_iter()
            .flatten()
            .map(|x| ((x - HINGE) / LENGTH).clamp(0., 1.))
            .sum::<f32>();
        let resistance = (0.92 + 0.55 * weight) * cosine + 0.85 * self.angle;
        self.speed += (sail - resistance - 3.2 * self.speed) * dt;
        self.angle += self.speed * dt;
        if !(0.0..=STOP).contains(&self.angle) {
            self.angle = self.angle.clamp(0., STOP);
            self.speed = 0.;
        }
    }
    pub(super) fn valid(self) -> bool {
        (0.0..=1.).contains(&self.reef)
            && (0.0..=STOP).contains(&self.angle)
            && (-3.0..=3.).contains(&self.speed)
    }
}

/// At boot height the banks screen the catch net. The exposed deck feels a
/// westward stream through the shutters, fading beyond either set of posts.
pub(crate) fn body_air(x: f32, y: f32) -> f32 {
    let reach =
        ((x - HINGE + 28.) / 32.).clamp(0., 1.) * ((HINGE + LENGTH + 28. - x) / 32.).clamp(0., 1.);
    if reach == 0. {
        return 0.;
    }
    let exposure = ((417. - y) / 53.).clamp(0., 1.) * reach;
    -super::wing().draft() * exposure
}
pub(crate) fn deck(x: f32) -> Option<[f32; 4]> {
    if !(HINGE - 1.0..=HINGE + LENGTH + 1.).contains(&x) {
        return None;
    }
    let (end, height) = super::wing().end();
    (x >= HINGE && x <= end).then_some([HINGE, SILL, end, height])
}
