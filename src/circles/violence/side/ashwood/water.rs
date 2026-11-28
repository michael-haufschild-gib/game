//! Six connected volumes in cistern-capacity units. The raised return is a
//! scoop wheel driven by the red river. Both branches discharge freely into it.
pub(super) const TOTAL: f64 = 6.0;
pub(super) const INITIAL: [f64; 6] = [4.0, 0.0, 0.0, 0.21, 0.26, 1.53];

#[derive(Clone, Copy)]
pub(super) struct Water {
    pub(super) volume: [f64; 6],
    pub(super) head: f64,
    pub(super) divide: f64,
}

impl Water {
    pub(super) const fn initial() -> Self {
        Self {
            volume: INITIAL,
            head: 0.0,
            divide: 0.5,
        }
    }

    pub(super) fn rates(self) -> [f64; 7] {
        let [cistern, upper, lower, willow, fuller, sump] = self.volume;
        let fork = lower * 1.45;
        [
            self.head * 1.4 * (cistern / 4.0).sqrt(),
            upper * 1.35,
            fork * (1.0 - self.divide),
            fork * self.divide,
            willow * 0.54 + (willow - 1.52).max(0.0),
            fuller * 0.68 + (fuller - 1.28).max(0.0),
            sump * 0.9,
        ]
    }

    pub(super) fn advance(&mut self, dt: f64) {
        let [valve, first, west, east, roots, drums, wheel] = self.rates().map(|flow| flow * dt);
        let valve = valve.min(self.volume[0]);
        let net = [
            wheel - valve,
            valve - first,
            first - west - east,
            west - roots,
            east - drums,
            roots + drums - wheel,
        ];
        for (stored, transfer) in self.volume.iter_mut().zip(net) {
            *stored += transfer;
        }
    }
}
