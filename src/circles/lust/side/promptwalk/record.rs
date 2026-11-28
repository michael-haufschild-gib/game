use super::{HAND, HOUSE, Walks, paper::TEETH, upper::Balcony};
use crate::core::checkpoint::{slot, unit};
use std::cell::RefCell;
const FIELDS: usize = 8 + TEETH;
thread_local! {static DRAFT:RefCell<Option<[Option<f32>;FIELDS]>>=const{RefCell::new(None)};}
pub(super) fn discard() {
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn promptwalk_saved(i: u32) -> f32 {
    let s = HOUSE.get();
    let p = s.low;
    match i {
        0 => s.high.stop,
        1 => s.high.pull,
        2 => s.high.recorded.into(),
        3 => s.high.cuff.into(),
        4 => p.bridge,
        5 => p.draw,
        6 => p.written as f32,
        7 => p.paired.into(),
        n => p
            .stylus
            .get((n - 8) as usize)
            .copied()
            .unwrap_or_default()
            .into(),
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn promptwalk_load_begin() {
    DRAFT.replace(Some([None; FIELDS]));
}
#[unsafe(no_mangle)]
pub extern "C" fn promptwalk_load_value(index: usize, n: f32) -> u32 {
    DRAFT.with_borrow_mut(|d| {
        if let Some(target) = d.as_mut().and_then(|cells| cells.get_mut(index))
            && target.is_none()
            && n.is_finite()
        {
            *target = Some(n);
            return 1;
        }
        *d = None;
        0
    })
}
fn upstairs(r: &[f32; FIELDS], front: u32) -> Option<Balcony> {
    let mut h = Balcony::ready();
    h.stop = r[0];
    h.pull = r[1];
    h.cuff = slot(r[3], 2)?;
    if !unit(h.stop) || !unit(h.pull) || r[2].fract() != 0. || !(-1. ..=255.).contains(&r[2]) {
        return None;
    }
    h.recorded = r[2] as i16;
    let accessible =
        front >= 8 || h.stop == Balcony::ready().stop && h.pull == 0. && h.recorded == -1;
    (accessible && (h.cuff == 0 || h.outcome() == 3)).then_some(h)
}
fn recover(r: [f32; FIELDS], front: u32) -> Option<Walks> {
    let mut s = Walks::new();
    s.high = upstairs(&r, front)?;
    let p = &mut s.low;
    p.bridge = r[4];
    p.draw = r[5];
    p.written = usize::from(slot(r[6], TEETH as u8)?);
    p.paired = slot(r[7], 1)? != 0;
    if !unit(p.bridge) || !unit(p.draw) || (p.draw * TEETH as f32).round() as usize != p.written {
        return None;
    }
    let accessible = front >= 9 && s.high.cuff > 0;
    if !accessible && (p.bridge != super::Paper::fresh().bridge || p.draw != 0.) {
        return None;
    }
    for (i, &value) in r[8..].iter().enumerate() {
        p.stylus[i] = slot(value, 255)?;
        if i >= p.written && p.stylus[i] != 0 {
            return None;
        }
    }
    (p.paired == p.two_strokes()).then_some(s)
}
#[unsafe(no_mangle)]
pub extern "C" fn promptwalk_load_end(front: u32) -> u32 {
    let Some(values) = DRAFT.take() else {
        return 0;
    };
    if values.contains(&None) {
        return 0;
    }
    let Some(s) = recover(values.map(Option::unwrap_or_default), front) else {
        return 0;
    };
    HOUSE.set(s);
    HAND.set(None);
    super::reprint();
    1
}
