#[derive(Clone, Copy)]
pub(super) struct Balcony {
    pub(super) stop: f32,
    pub(super) pull: f32,
    pub(super) recorded: i16,
    pub(super) cuff: u8,
}
impl Balcony {
    pub(super) const fn ready() -> Self {
        Self {
            stop: 0.04,
            pull: 0.,
            recorded: -1,
            cuff: 0,
        }
    }
    pub(super) fn swing(self) -> f32 {
        (1.16 * self.pull).min(1.14 - 0.72 * self.stop)
    }
    pub(super) fn draw(&mut self, to: f32) {
        if self.cuff == 0 && self.pull < 0.92 && to >= 0.92 {
            self.recorded = (self.stop * 255.).round() as i16;
        }
        self.pull = to;
    }
    pub(super) fn outcome(self) -> u8 {
        if self.recorded < 0 {
            return 0;
        }
        let limit = self.recorded_swing();
        if limit < 0.70 {
            1
        } else if limit > 0.94 {
            2
        } else {
            3
        }
    }
    pub(super) fn recorded_swing(self) -> f32 {
        1.14 - 0.72 * f32::from(self.recorded) / 255.
    }
}
