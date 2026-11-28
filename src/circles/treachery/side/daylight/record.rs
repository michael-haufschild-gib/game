//! Lamp, spring and wax restore from their original machine. The service
//! walk owns the material margin and the last visible moment at the table.
use super::{Paper, Passage, STATE};
use crate::core::checkpoint::slot;
use std::cell::Cell;
const WIDTH: usize = 6;
thread_local! {static DRAFT:Cell<Option<[Option<f32>;WIDTH]>>=const{Cell::new(None)};}

pub(super) fn clear() {
    DRAFT.set(None);
}
#[unsafe(no_mangle)]
pub extern "C" fn daylight_saved(i: u32) -> f32 {
    let p = STATE.get();
    match i {
        0 => p.side.into(),
        1 => p.paper.wet,
        2 => p.paper.bend,
        3 => p.paper.speed,
        4 => (p.visits | (u8::from(p.before_comb.unwrap_or(p.comb)) << 3)).into(),
        5 => p.morning,
        _ => 0.,
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn daylight_load_begin() {
    DRAFT.set(Some([None; WIDTH]));
}
#[unsafe(no_mangle)]
pub extern "C" fn daylight_load_value(i: usize, v: f32) -> u32 {
    let Some(mut data) = DRAFT.take() else {
        return 0;
    };
    if !v.is_finite() || data.get(i) != Some(&None) {
        return 0;
    }
    data[i] = Some(v);
    DRAFT.set(Some(data));
    1
}
fn decode(data: [f32; WIDTH], frontier: u32) -> Option<Passage> {
    let [side, wet, bend, speed, record, morning] = data;
    let side = slot(side, 62)?;
    let record = slot(record, 15)?;
    if !matches!(side, 0 | 61 | 62)
        || !(0. ..=1.).contains(&wet)
        || !(0.025..=1.96).contains(&bend)
        || !(-4. ..=4.).contains(&speed)
        || !(0. ..1.).contains(&morning)
    {
        return None;
    }
    if u32::from(side) > frontier
        || (frontier < 61 && data != [0., 1., 1.92, 0., 0., 0.])
        || (record & 4 != 0 && frontier < 62)
    {
        return None;
    }
    Some(Passage {
        side,
        paper: Paper { wet, bend, speed },
        visits: record & 7,
        comb: record & 8 != 0,
        morning,
        ..Passage::new()
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn daylight_load_end(frontier: u32) -> u32 {
    let Some(entries) = DRAFT.take() else {
        return 0;
    };
    if entries.contains(&None) {
        return 0;
    }
    let Some(state) = decode(entries.map(Option::unwrap_or_default), frontier) else {
        return 0;
    };
    STATE.set(state);
    1
}
