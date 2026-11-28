use super::flight::{APRON, Flight, across, lift};
use super::{Flags, LOWER, RIGHT, UPPER, bit, slot, unit, xy};

impl Flags {
    pub(super) fn checkpoint(&self) -> [f32; 7] {
        [
            self.vane.x,
            self.vane.y,
            self.pass.into(),
            self.distance,
            self.flight.y,
            self.flight.slope,
            self.collected.into(),
        ]
    }

    pub(super) fn unpack([x, y, pass, distance, height, slope, done]: [f32; 7]) -> Option<Self> {
        let collected = bit(done)?;
        let pass = slot(pass, 4)?;
        let valid = (405.0..=586.0).contains(&x) && (228.0..=360.0).contains(&y);
        let wind = (UPPER..=441.).contains(&height) && (0.0..=0.80).contains(&slope);
        let moving = matches!(pass, 1 | 2) || distance == 0.;
        (valid && wind && unit(distance) && moving && (!collected || pass == 4)).then_some(Self {
            vane: xy(x, y),
            pass,
            distance,
            flight: Flight { y: height, slope },
            collected,
        })
    }
}

pub(crate) fn migrate_flight(old: &[f32]) -> Option<[f32; 7]> {
    let &[x, y, pass, distance, net, done] = old else {
        return None;
    };
    if !(UPPER..=441.).contains(&net) {
        return None;
    }
    let mut flight = Flight::still(LOWER);
    match slot(pass, 4)? {
        2 => {
            flight = Flight::still(UPPER);
            let vane=xy(x,y);
            let at=across(distance);
            flight.carry(RIGHT,at,vane);
            flight.y=UPPER+0.8*lift(vane)*(x-at).max(0.);
            if flight.y>=APRON { flight.slope=0.; }
        }
        3 => flight.y = net,
        _ => {}
    }
    let migrated = [x, y, pass, distance, flight.y, flight.slope, done];
    Flags::unpack(migrated).map(|flags| flags.checkpoint())
}
