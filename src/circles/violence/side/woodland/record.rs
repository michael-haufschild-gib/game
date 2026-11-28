use super::{WORK, Wood};
use crate::core::checkpoint::{slot, unit};
use std::cell::RefCell;
thread_local! {
    static DRAFT:RefCell<Option<[Option<f32>;9]>>=const{RefCell::new(None)};
}
pub(super) fn discard() {
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn woodland_load_begin() {
    DRAFT.replace(Some([None; 9]));
}
#[unsafe(no_mangle)]
pub extern "C" fn woodland_load_value(i: usize, n: f32) -> u32 {
    DRAFT.with_borrow_mut(|d| {
        let slot = d.as_mut().and_then(|f| f.get_mut(i));
        if let Some(s) = slot
            && s.is_none()
            && n.is_finite()
        {
            *s = Some(n);
            return 1;
        }
        *d = None;
        0
    })
}
pub(super) fn field(w: Wood, i: u32) -> f32 {
    match i {
        0 => w.snare.into(),
        1 => w.hold.into(),
        2 => w.hem,
        3 => w.sight.into(),
        4 => w.pivot,
        5 => w.landed.into(),
        6 => w.roll,
        7 => w.speed,
        8 => w.age,
        _ => 0.,
    }
}
fn earned(w: Wood, frontier: u32, choice: u8) -> bool {
    let caught = w.hold == 0 || w.snare == w.hold;
    let lit = !w.sight || w.hold > 0 && frontier >= 43;
    let rested = w.landed == 0 || frontier >= 48 && w.landed == choice && w.sight;
    let start = Wood::new();
    let banks = frontier >= 42 || w.snare == 0 && w.hold == 0;
    let linen = frontier >= 43 || w.hem == start.hem;
    let bearing = frontier >= 48 || w.pivot == start.pivot;
    caught && lit && rested && banks && linen && bearing
}
fn read_draft() -> Option<[f32; 9]> {
    let data = DRAFT.take()?;
    (!data.contains(&None)).then(|| data.map(Option::unwrap_or_default))
}
#[unsafe(no_mangle)]
pub extern "C" fn woodland_load_end(frontier: u32, choice: u32) -> u32 {
    let Some([snare, hold, hem, sight, pivot, landed, roll, speed, age]) = read_draft() else {
        return 0;
    };
    let mut w = Wood::new();
    let (Some(s), Some(h), Some(eye), Some(out)) = (
        slot(snare, 2),
        slot(hold, 2),
        slot(sight, 1),
        slot(landed, 2),
    ) else {
        return 0;
    };
    let dynamics =
        roll.abs() <= 0.33 && speed.abs() <= 3. && unit(hem) && (0. ..=5.).contains(&age);
    if !dynamics || !(802. ..=910.).contains(&pivot) || choice > 2 || out == 0 && age != 0. {
        return 0;
    }
    w.snare = s;
    w.hold = h;
    w.hem = hem;
    w.sight = eye != 0;
    w.pivot = pivot;
    w.landed = out;
    w.roll = roll;
    w.speed = speed;
    w.age = age;
    if !earned(w, frontier, choice as u8) {
        return 0;
    }
    let held = w.side() * 0.23;
    for g in &mut w.groves[..2] {
        g.rest(held);
    }
    super::woodland_reset();
    WORK.set(w);
    1
}
