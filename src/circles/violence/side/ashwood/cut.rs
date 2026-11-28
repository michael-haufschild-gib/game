use super::water::{INITIAL, TOTAL, Water};

#[derive(Clone, Copy)]
pub(super) struct Cut {
    pub(super) water: Water,
    pub(super) hands: u8,
    pub(super) passenger: u8,
    pub(super) travelled: f64,
}

impl Cut {
    pub(super) const fn new() -> Self {
        Self {
            water: Water::initial(),
            hands: 0,
            passenger: 0,
            travelled: 0.0,
        }
    }

    pub(super) fn working(self, branch: usize) -> bool {
        let band = [0.65..=1.01, 0.54..=0.84];
        band[branch].contains(&self.water.volume[3 + branch])
    }

    pub(super) fn fork(self) -> u8 {
        let [willow, fuller] = [self.water.volume[3], self.water.volume[4]];
        if willow >= 1.16 && (0.26..=0.46).contains(&fuller) {
            1
        } else if fuller >= 0.95 && (0.32..=0.55).contains(&willow) {
            2
        } else {
            0
        }
    }

    pub(super) fn engage(&mut self, branch: usize) {
        if self.working(branch) {
            self.hands |= 1 << branch;
        }
    }

    pub(super) fn cast_off(&mut self) {
        if self.hands == 3 && self.passenger == 0 {
            self.passenger = self.fork();
        }
    }

    pub(super) fn advance(&mut self, dt: f64) {
        self.water.advance(dt);
        if self.passenger > 0 {
            let branch = usize::from(self.passenger - 1);
            let speed = 73.0 + 105.0 * self.water.volume[branch + 3];
            self.travelled = (self.travelled + dt * speed / self.distance()).min(1.0);
        }
    }

    fn start(self) -> f64 {
        if self.passenger == 1 {
            44.0 * 960.0 + 169.0
        } else {
            45.0 * 960.0 + 795.0
        }
    }

    fn distance(self) -> f64 {
        49.0 * 960.0 + 195.0 - self.start()
    }

    pub(super) fn boat(self) -> f64 {
        self.start() + self.travelled * self.distance()
    }

    pub(super) fn record(self, field: u32) -> f64 {
        match field {
            0 => self.water.head,
            1 => self.water.divide,
            2..=7 => self.water.volume[(field - 2) as usize],
            8 => f64::from(self.hands),
            9 => f64::from(self.passenger),
            10 => self.travelled,
            11 => f64::from(self.fork()),
            12 => self.boat(),
            13..=19 => self.water.rates()[(field - 13) as usize],
            _ => 0.0,
        }
    }

    pub(super) fn restore(data: [f64; 11], frontier: u32) -> Option<Self> {
        let [
            head,
            divide,
            a,
            b,
            c,
            west,
            east,
            sump,
            hands,
            passenger,
            travelled,
        ] = data;
        let volume = [a, b, c, west, east, sump];
        let unit = |x: f64| (0.0..=1.0).contains(&x);
        if ![head, divide, travelled].into_iter().all(unit)
            || !volume.iter().all(|v| (0.0..=TOTAL).contains(v))
            || (volume.iter().sum::<f64>() - TOTAL).abs() > 0.000_001
        {
            return None;
        }
        let hands = choice(hands, 3)?;
        let passenger = choice(passenger, 2)?;
        if frontier < 42 && (volume != INITIAL || head != 0.0) || frontier < 43 && divide != 0.5 {
            return None;
        }
        let legal = (hands & 1 == 0 || frontier >= 44) && (hands & 2 == 0 || frontier >= 45);
        if !legal
            || (passenger != 0 && (frontier < 46 || hands != 3))
            || (passenger == 0 && travelled != 0.0)
        {
            return None;
        }
        Some(Self {
            water: Water {
                volume,
                head,
                divide,
            },
            hands,
            passenger,
            travelled,
        })
    }
}

fn choice(value: f64, max: u8) -> Option<u8> {
    (0..=max).find(|n| f64::from(*n) == value)
}
