use super::{
    cargo::Cargo,
    rig::{Rig, WIDTH},
};
use crate::core::checkpoint::{slot, unit};
impl Rig {
    pub(super) fn fields(self) -> [f32; WIDTH] {
        let c = self.cargo;
        [
            self.reel,
            self.seen.into(),
            self.stayed.into(),
            self.lift,
            c.handle,
            c.purchase,
            c.turn,
            c.speed,
            c.pin.into(),
            c.lid,
            c.bruised.into(),
            self.stroke,
            self.tip,
            self.failed.into(),
            self.ending.into(),
            self.witness.into(),
            self.offered.into(),
            self.tip_rate,
            self.coiled,
        ]
    }
    pub(super) fn read(self, i: usize) -> f32 {
        match i {
            18..=21 => self.historical()[i - 18],
            22 => self.cargo.bearings().into(),
            23 => self.cargo.route(self.lift).into(),
            24 => self.coiled,
            _ => self.fields().get(i).copied().unwrap_or_default(),
        }
    }
    pub(super) fn load(f: [f32; WIDTH], frontier: u32) -> Option<Self> {
        let bit = |i: usize| slot(f[i], 1).map(|n| n == 1);
        let c = Cargo {
            handle: f[4],
            purchase: f[5],
            turn: f[6],
            speed: f[7],
            pin: bit(8)?,
            lid: f[9],
            bruised: bit(10)?,
        };
        let r = Self {
            reel: f[0],
            seen: slot(f[1], 3)?,
            stayed: bit(2)?,
            lift: f[3],
            cargo: c,
            stroke: f[11],
            tip: f[12],
            failed: bit(13)?,
            ending: slot(f[14], 2)?,
            witness: bit(15)?,
            offered: bit(16)?,
            tip_rate: f[17],
            coiled: f[18],
        };
        (r.valid() && r.reachable(frontier)).then_some(r)
    }
    fn reachable(self, frontier: u32) -> bool {
        if frontier < 46 {
            return self == Self::first();
        }
        if frontier == 46 {
            return self.seen <= 1 && self.untouched();
        }
        frontier >= 48 || !self.witness
    }
    fn untouched(self) -> bool {
        !self.stayed
            && self.lift == 0.
            && self.cargo == Cargo::first()
            && self.stroke == 0.
            && self.tip == 0.
            && self.tip_rate == 0.
            && self.coiled == 0.
            && !self.failed
            && !self.offered
            && self.ending == 0
            && !self.witness
    }
    fn valid(self) -> bool {
        if ![self.reel, self.lift, self.stroke, self.coiled]
            .into_iter()
            .all(unit)
            || !self.cargo.valid()
            || self.tip.abs() > 0.302
            || self.tip_rate.abs() > 4.
        {
            return false;
        }
        if self.seen != 3 {
            return self.untouched();
        }
        if self.ending > 0 {
            return self.stayed
                && self.ending == self.cargo.route(self.lift)
                && self.stroke == 1.
                && !self.failed
                && !self.offered;
        }
        if self.witness || self.offered && !self.stayed {
            return false;
        }
        self.coiled == 0. && (self.stroke == 0. || self.offered && self.stroke < 1.)
    }
}
