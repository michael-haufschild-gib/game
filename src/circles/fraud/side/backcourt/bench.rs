use super::paper::{Paper, ROWS};
use crate::core::checkpoint::{slot, unit};
pub(super) const WIDTH: usize = 12 + 3 * ROWS;

#[derive(Clone, Copy, PartialEq)]
pub(super) struct Bench {
    pub(super) striking: u8,
    pub(super) stroke: f32,
    pub(super) signed: u8,
    pub(super) square: u8,
    pub(super) sponge: u8,
    pub(super) heel: f32,
    pub(super) trial: u8,
    pub(super) placed: u8,
    pub(super) destination: u8,
    pub(super) compared: bool,
    pub(super) answered: bool,
    pub(super) paper: Paper,
}
impl Bench {
    pub(super) const fn first() -> Self {
        Self {
            striking: 0,
            stroke: 0.,
            signed: 0,
            square: 0,
            sponge: 0,
            heel: 0.14,
            trial: 0,
            placed: 0,
            destination: 0,
            compared: false,
            answered: false,
            paper: Paper::blank(),
        }
    }
    pub(super) fn settle(&mut self) {
        self.trial = self.paper.reading(self.signed);
    }
    pub(super) fn rinse(&mut self) {
        self.sponge = 1;
        self.paper = Paper::blank();
        self.trial = 0;
    }
    pub(super) fn fields(self) -> [f32; WIDTH] {
        let mut out = [0.; WIDTH];
        out[..12].copy_from_slice(&[
            self.signed.into(),
            self.square.into(),
            self.sponge.into(),
            self.heel,
            self.paper.edge,
            self.trial.into(),
            self.destination.into(),
            self.compared.into(),
            self.answered.into(),
            self.placed.into(),
            self.striking.into(),
            self.stroke,
        ]);
        for (chunk, values) in out[12..].chunks_exact_mut(ROWS).zip([
            self.paper.water,
            self.paper.pigment,
            self.paper.drift,
        ]) {
            chunk.copy_from_slice(&values);
        }
        out
    }
    pub(super) fn from_fields(data: [f32; WIDTH], frontier: u32) -> Option<Self> {
        let mut s = Self::first();
        s.signed = slot(data[0], 3)?;
        s.square = slot(data[1], 2)?;
        s.sponge = slot(data[2], 2)?;
        s.heel = data[3];
        s.paper.edge = data[4];
        s.trial = slot(data[5], 3)?;
        s.destination = slot(data[6], 2)?;
        s.placed = slot(data[9], 2)?;
        s.striking = slot(data[10], 2)?;
        s.stroke = data[11];
        s.compared = slot(data[7], 1)? != 0;
        s.answered = slot(data[8], 1)? != 0;
        for (values, chunk) in [&mut s.paper.water, &mut s.paper.pigment, &mut s.paper.drift]
            .into_iter()
            .zip(data[12..].chunks_exact(ROWS))
        {
            values.copy_from_slice(chunk);
        }
        s.compatible(frontier).then_some(s)
    }
    fn admissible_hand(self) -> bool {
        if self.striking != 0 {
            return self.square == self.striking
                && self.stroke < 1.
                && self.signed & self.striking == 0;
        }
        self.stroke == 0.
            && ((self.square == 0 && self.signed == 0) || self.signed & self.square != 0)
    }
    pub(super) fn press(&mut self, dt: f32) {
        if self.striking == 0 {
            return;
        }
        self.stroke = (self.stroke + dt / 0.82).min(1.);
        if self.stroke >= 1. {
            self.signed |= self.striking;
            self.striking = 0;
            self.stroke = 0.;
        }
    }
    fn compatible(self, frontier: u32) -> bool {
        if frontier < 52 {
            return self == Self::first();
        }
        if frontier < 53
            && (self.sponge != 0 || self.paper != Paper::blank() || self.destination != 0)
        {
            return false;
        }
        let fields = self.fields();
        let mut unit_values = [self.heel, self.paper.edge, self.stroke]
            .into_iter()
            .chain(fields[12..].iter().copied());
        if !unit_values.all(unit) || !self.paper.possible(self.sponge) {
            return false;
        }
        if !self.admissible_hand() || self.signed != 3 && (self.paper.edge > 0. || self.sponge != 0)
        {
            return false;
        }
        if self.paper.edge == 1. && self.trial != self.paper.reading(self.signed) {
            return false;
        }
        if self.paper.edge < 1. && self.trial != 0 {
            return false;
        }
        (self.placed == 0 || self.trial == 3)
            && (self.destination == 0 || self.placed == self.destination)
            && (!self.compared || frontier >= 55 && self.destination != 0)
            && (!self.answered || frontier >= 63 && self.destination != 0)
    }
}
