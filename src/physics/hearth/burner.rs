use super::CELLS;
use super::charge::Charge;
use super::light::Lamp;
use super::parcel::{Gas, Noise};
use super::print::{Cell, develop};

const PACKETS: usize = 72;
pub(super) struct Fire {
    gas: [Gas; PACKETS],
    noise: Noise,
    next: usize,
    eddy: f32,
    bed: f32,
    pending: Charge,
    active: bool,
    revision: u64,
    exhaust: f32,
    lamp: Lamp,
    mouth: &'static [u8; CELLS],
    bed_light: f32,
    pub(super) pixels: [[u8; 4]; CELLS],
}

impl Fire {
    pub(super) const fn cold(seed: u32, revision: u64) -> Self {
        Self {
            gas: [Gas::EMPTY; PACKETS],
            noise: Noise(seed),
            next: 0,
            eddy: 0.,
            bed: 0.,
            pending: Charge::EMPTY,
            active: false,
            revision,
            exhaust: 0.,
            lamp: Lamp::COLD,
            mouth: &[255; CELLS],
            bed_light: 0.,
            pixels: [[0; 4]; CELLS],
        }
    }

    pub(super) fn reset(&mut self, seed: u32) {
        *self = Self::cold(seed, self.revision.saturating_add(1));
    }

    pub(super) fn install(&mut self, seed: u32, mouth: &'static [u8; CELLS]) {
        self.reset(seed);
        self.mouth = mouth;
    }

    fn stoke(&mut self, feed: f32, draft: f32) {
        self.bed += (feed - self.bed) * if feed > self.bed { 0.105 } else { 0.068 };
        if self.bed < 0.006 && feed == 0. {
            self.bed = 0.;
        }
        if self.bed <= 0. {
            return;
        }
        let fluctuation = (self.noise.unit() - 0.5) * 0.92;
        self.eddy += (fluctuation - self.eddy) * 0.21;
        self.gas[self.next] = Gas::fresh(self.bed, draft, self.eddy, &mut self.noise);
        self.next = (self.next + 1) % PACKETS;
    }

    fn tick(&mut self, feed: f32, draft: f32) {
        self.stoke(feed, draft);
        self.active = self.bed > 0.;
        let mut exhaust = 0.;
        for g in &mut self.gas {
            g.advance(draft);
            if g.amount == 0. {
                continue;
            }
            self.active = true;
            let rim = (1. - ((g.y - 0.13) / 0.19).abs()).max(0.);
            let mouth = (g.x.min(1. - g.x) * 12.).clamp(0., 1.);
            exhaust += rim * mouth * g.amount * g.heat * g.up;
        }
        self.exhaust = (exhaust / 8.).min(1.);
    }

    pub(super) fn advance(&mut self, dt: f32, feed: f32, draft: f32, field: &mut [Cell; CELLS]) {
        if !self.active && feed == 0. && !self.pending.supplied() {
            self.pending = Charge::EMPTY;
            return;
        }
        let (steps, first_feed, first_draft) = self.pending.admit(dt, feed, draft);
        if steps == 0 {
            return;
        }
        self.tick(first_feed, first_draft);
        for _ in 1..steps {
            self.tick(feed, draft);
        }
        (self.lamp, self.bed_light) = develop(&self.gas, field, &mut self.pixels, self.mouth);
        self.revision = self.revision.saturating_add(u64::from(steps));
    }

    pub(super) fn read(&self, field: u32) -> f64 {
        let value = match field {
            0 => self.lamp.power,
            1 => self.lamp.x,
            2 => self.lamp.y,
            3 => self.lamp.half_x,
            4 => self.lamp.half_y,
            5 => self.exhaust,
            6 => return self.revision as f64,
            7 => f32::from(self.active || self.pending.supplied()),
            8 => self.bed_light,
            _ => 0.,
        };
        f64::from(value)
    }
}
