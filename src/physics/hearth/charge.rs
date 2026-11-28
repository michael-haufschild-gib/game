/// The unfinished fraction of one gas update and the fuel and draught it saw.
pub(super) struct Charge {
    ticks: f64,
    feed: f64,
    draft: f64,
}

impl Charge {
    pub(super) const EMPTY: Self = Self {
        ticks: 0.,
        feed: 0.,
        draft: 0.,
    };

    pub(super) fn supplied(&self) -> bool {
        self.feed > 0.
    }

    pub(super) fn admit(&mut self, dt: f32, feed: f32, draft: f32) -> (u8, f32, f32) {
        let elapsed = (f64::from(dt) * 36.).min(6.);
        let total = self.ticks + elapsed;
        let steps = (total + 1e-7).floor().min(6.) as u8;
        let fuel = f64::from(feed);
        let air = f64::from(draft);
        if steps == 0 {
            self.ticks = total;
            self.feed += fuel * elapsed;
            self.draft += air * elapsed;
            return (0, 0., 0.);
        }
        let remaining = 1. - self.ticks;
        let first = (
            (self.feed + fuel * remaining) as f32,
            (self.draft + air * remaining) as f32,
        );
        self.ticks = (total - f64::from(steps)).max(0.);
        self.feed = fuel * self.ticks;
        self.draft = air * self.ticks;
        (steps, first.0, first.1)
    }
}
