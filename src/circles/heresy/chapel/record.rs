use super::{
    Chapel, FIELDS, LAMP, RIM,
    field::{Air, CELLS},
};
use crate::circles::heresy::folio::flag;
use crate::core::checkpoint::unit;
use std::borrow::Cow;

fn controls(data: &[f32]) -> bool {
    data[..3].iter().copied().all(unit) && (-0.26..=0.26).contains(&data[3]) && unit(data[4])
}
fn old_receiver(endpoint: f32) -> f32 {
    (1.0 - (endpoint - RIM.y).abs() / 22.0).max(0.0)
}
pub(crate) fn migrate(prior: &[f32]) -> Option<Vec<f32>> {
    if prior.len() != 7 || !controls(prior) {
        return None;
    }
    let (card, read) = (flag(prior[5])?, flag(prior[6])?);
    let old_y = LAMP.y + (RIM.x - LAMP.x) * prior[3].tan();
    let old_beam = old_receiver(old_y) * (-2.6 * prior[4]).exp();
    let old_haze = 1.0 - (-2.1 * prior[4]).exp();
    if read && !(card && old_beam > 0.62 && old_haze > 0.10) {
        return None;
    }
    // Older shutters recorded just one well-mixed room. That is all the
    // initial distribution we can recover; subsequent transport is spatial.
    let mut recovered = Vec::with_capacity(FIELDS);
    recovered.extend_from_slice(prior);
    recovered.resize(FIELDS, prior[4]);
    Some(recovered)
}

impl Chapel {
    pub(super) fn field(&self, before: Option<&Self>, i: usize) -> f32 {
        let held = before.unwrap_or(self);
        match i {
            0 => held.vent,
            1 => held.tongue,
            2 => held.door,
            3 => held.aim,
            4 => self.mean,
            5 => held.card.into(),
            6 => self.read.into(),
            _ => self.air.0.get(i - 7).copied().unwrap_or(0.),
        }
    }
    pub(super) fn archive(&self) -> [f32; FIELDS] {
        std::array::from_fn(|i| self.field(None, i))
    }
    pub(super) fn restore(data: [f32; FIELDS]) -> Option<Self> {
        if !controls(&data) || !data[7..].iter().copied().all(unit) {
            return None;
        }
        let (card, read) = (flag(data[5])?, flag(data[6])?);
        let cells: [f32; CELLS] = data[7..].try_into().ok()?;
        let state = Self::open([data[0], data[1], data[2], data[3]], Air(cells), card, read);
        if (state.mean - data[4]).abs() > 0.000_015 {
            return None;
        }
        // An already witnessed book survives a later change in the air.
        // The original receiver admitted a wider range of witnessed angles.
        if read && !(card && old_receiver(state.light.endpoint) > 0.62) {
            return None;
        }
        Some(state)
    }
    pub(super) fn rewind<'a>(&self, before: &'a Self) -> Cow<'a, Self> {
        Cow::Owned(Self::open(
            [before.vent, before.tongue, before.door, before.aim],
            self.air.clone(),
            before.card,
            self.read,
        ))
    }
}
