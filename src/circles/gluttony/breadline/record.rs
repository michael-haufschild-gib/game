use super::*;

const PREVIOUS: usize = 14 + race::FIELDS;

impl Breadline {
    pub(super) fn record(&self, i: usize) -> f32 {
        if i >= PREVIOUS {
            return scalar(&[self.pocket.into(), self.delivery.filled, self.delivery.clock()], i - PREVIOUS);
        }
        if i >= 14 {
            return self.race.value(i - 14);
        }
        scalar(
            &[
                self.baskets[0].into(),
                self.baskets[1].into(),
                self.sacks[0].into(),
                self.sacks[1].into(),
                self.sacks[2].into(),
                self.bypass,
                self.captured,
                self.balance.position,
                f32::from(self.running),
                f32::from(self.stamped),
                f32::from(self.read),
                self.sample.into(),
                self.sample_y,
                self.wet_mark,
            ],
            i,
        )
    }

    pub(super) fn from_record(data: &[f32]) -> Option<Self> {
        if ![13, PREVIOUS, <Self as Kitchen>::FIELDS].contains(&data.len()) {
            return None;
        }
        let &[b0, b1, s0, s1, s2, bypass, captured, balance, running, stamp, read, sample, y] =
            &data[..13]
        else {
            return None;
        };
        let baskets = [slot(b0, 2)?, slot(b1, 2)?];
        let last = if data.len() > PREVIOUS { 4 } else { 3 };
        let sacks = [slot(s0, last)?, slot(s1, last)?, slot(s2, last)?];
        if ![bypass, captured, balance, y].into_iter().all(unit)
            || ![running, stamp, read].into_iter().all(crate::core::checkpoint::bit)
        {
            return None;
        }
        if stacked(&baskets) || stacked(&sacks) || (read == 1.0 && stamp != 1.0) {
            return None;
        }
        if running == 1.0 && sacks[1] != 1 {
            return None;
        }
        let sample = slot(sample, 3)?;
        let (wet_mark, race) = wet_race(data, bypass, sample, y)?;
        let (pocket, delivery) = load_delivery(data, baskets, sacks, stamp, read)?;
        Some(Self {
            baskets,
            sacks,
            bypass,
            captured,
            balance: Travel::at(balance),
            running: running == 1.0,
            stamped: stamp == 1.0,
            read: read == 1.0,
            wet_mark,
            race,
            sample,
            sample_y: y,
            pocket,
            delivery,
        })
    }
}

fn load_delivery(data: &[f32], baskets: [u8; 2], sacks: [u8; 3], stamp: f32, read: f32)
    -> Option<(u8, delivery::Delivery)> {
    let attached = baskets[1] == 2 && sacks[0] == 3;
    // An earlier signed sack may already have been moved away from its sieve.
    // In that case the completed measure starts on the head of the wire.
    let old_fill = if stamp == 1. && !attached { 1. } else { read };
    let [pocket, fill, clock] = data.get(PREVIOUS..).and_then(|s| s.first_chunk()).copied()
        .unwrap_or([0.,old_fill,read]);
    if stamp == 1. && fill < 1. && !attached { return None; }
    Some((slot(pocket,3)?,delivery::Delivery::restore(fill,clock,stamp==1.)?))
}

fn wet_race(data: &[f32], bypass: f32, sample: u8, y: f32) -> Option<(f32, race::Race)> {
    if data.len() == 13 {
        // Only depth survives in earlier cups. Movement away from the deposit
        // point proves this much immersion. No loose material was recorded.
        let soaking = sample.checked_sub(1).map_or(0., |i| {
            let k = usize::from(i);
            ((y - 0.4) / (DENSITIES[k] - 1.) * WICKING[k]).clamp(0., 1.)
        });
        return Some((soaking, race::Race::steady(bypass)));
    }
    let wet = data[13];
    if !unit(wet) || (sample == 0 && wet > 0.) {
        return None;
    }
    Some((wet, race::Race::restore(&data[14..PREVIOUS])?))
}
