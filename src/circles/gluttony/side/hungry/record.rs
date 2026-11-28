use super::{
    WIDTH,
    meal::{HOME, LAND, Meal},
};
use crate::core::checkpoint::{slot, unit};
impl Meal {
    pub(super) fn fields(self) -> [f32; WIDTH] {
        [
            self.shelf[0],
            self.shelf[1],
            self.on_shelf[0].into(),
            self.on_shelf[1].into(),
            self.filled[0],
            self.filled[1],
            self.spoon,
            self.film,
            self.falling,
            self.age,
            self.drawn,
            self.measured,
            self.pot,
            self.waste,
            self.eaten,
            self.recipient.into(),
            self.handover,
            self.sharing,
            self.served.into(),
            self.splash,
            self.spoon_bay.into(),
        ]
    }
    pub(super) fn restore(f: [f32; WIDTH], frontier: u32) -> Option<Self> {
        if !f.into_iter().all(f32::is_finite) {
            return None;
        }
        let batch = Self {
            shelf: [f[0], f[1]],
            on_shelf: [slot(f[2], 1)? == 1, slot(f[3], 1)? == 1],
            filled: [f[4], f[5]],
            spoon: f[6],
            film: f[7],
            falling: f[8],
            age: f[9],
            drawn: f[10],
            measured: f[11],
            pot: f[12],
            waste: f[13],
            eaten: f[14],
            recipient: slot(f[15], 2)?,
            handover: f[16],
            sharing: f[17],
            served: slot(f[18], 1)? == 1,
            splash: f[19],
            spoon_bay: slot(f[20], 2)?,
        };
        if !batch.valid(frontier) {
            return None;
        }
        Some(batch)
    }
    fn valid(self, frontier: u32) -> bool {
        if frontier < 16 {
            return self.fields() == Self::fresh().fields();
        }
        if self.served && frontier < 17 || self.sharing > 0. && frontier < 18 {
            return false;
        }
        let motion = [self.handover, self.sharing, self.splash]
            .into_iter()
            .all(unit)
            && (0. ..=LAND).contains(&self.age);
        motion && self.matches_stations() && self.balances()
    }
    fn matches_stations(self) -> bool {
        let pieces = [self.filled[0], self.filled[1], self.spoon, self.falling]
            .into_iter()
            .all(crate::core::checkpoint::bit)
            && slot(self.film, 2).is_some();
        let tray = self.shelf.iter().enumerate().all(|(i, x)| {
            if self.on_shelf[i] {
                (688. ..=748.).contains(x)
            } else {
                *x == HOME[i]
            }
        });
        let shared = if self.recipient == 0 {
            self.eaten == 0. && self.handover == 0.
        } else {
            self.eaten == 1.
        };
        let spoon = match self.spoon_bay {
            0 => self.spoon == 0.,
            1 => self.served && self.spoon == 1.,
            _ => self.served && self.spoon == 0.,
        };
        pieces && tray && shared && spoon
    }
    fn balances(self) -> bool {
        let receipts = [
            self.measured,
            self.pot,
            self.waste,
            self.eaten,
            self.film,
            self.falling,
            self.spoon,
            self.filled[0],
            self.filled[1],
        ];
        (0. ..=8_000_000.).contains(&self.drawn)
            && receipts.iter().all(|v| *v >= 0.)
            && (receipts.into_iter().sum::<f32>() - self.drawn).abs() < 0.005
    }
}
