//! A last piece of wet washing can be carried on the archive walk.
mod linen;
mod record;
mod station;
mod walk;
mod washing;
use record::WIDTH;
pub(crate) use station::attach;
use std::cell::RefCell;
use washing::{HOME, MAX, Washing};
thread_local! {
    static LAUNDRY:RefCell<Washing>=RefCell::new(Washing::new());
    static DRAFT:RefCell<Option<[Option<f32>;WIDTH]>>=const{RefCell::new(None)};
}
fn returned() -> bool {
    crate::circles::greed::side::reliefseat::seat_get(20) > 0.
        && crate::circles::greed::side::reliefseat::seat_get(33) == 1.
}
#[unsafe(no_mangle)]
pub extern "C" fn shirt_reset() {
    LAUNDRY.replace(Washing::new());
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn shirt_step(dt: f32, limit: f32, occupied: u32) {
    if !(0. ..=0.2).contains(&dt) || dt == 0. || !limit.is_finite() || limit < HOME[1] + 20. {
        return;
    }
    LAUNDRY.with_borrow_mut(|w| {
        w.visible = returned();
        if !w.visible {
            return;
        }
        let n = (dt * 120.).ceil() as u8;
        for _ in 0..n {
            w.advance(dt / f32::from(n), limit.min(MAX), occupied != 0);
        }
    });
}
#[unsafe(no_mangle)]
pub extern "C" fn shirt_read(i: usize) -> f32 {
    LAUNDRY.with_borrow(|w| match i {
        18 => f32::from(w.visible),
        19 => w.revision as f32,
        20 => w.cuff.x,
        21 => w.cuff.y,
        22 => w.open,
        _ => record::value(w, i),
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn shirt_saved(i: usize) -> f32 {
    LAUNDRY.with_borrow(|w| record::value(w, i))
}
#[unsafe(no_mangle)]
pub extern "C" fn shirt_person(i: usize, field: u32) -> f32 {
    LAUNDRY.with_borrow(|w| w.bodies.get(i).map_or(0., |b| b.read(field)))
}
#[unsafe(no_mangle)]
pub extern "C" fn shirt_fold(i: usize, field: u32) -> f32 {
    LAUNDRY.with_borrow(|w| w.linen.point(i, field))
}
#[unsafe(no_mangle)]
pub extern "C" fn shirt_load_begin() {
    DRAFT.replace(Some([None; WIDTH]));
}
#[unsafe(no_mangle)]
pub extern "C" fn shirt_load_value(i: usize, v: f32) -> u32 {
    DRAFT.with_borrow_mut(|d| {
        if let Some(slot) = d.as_mut().and_then(|r| r.get_mut(i))
            && slot.is_none()
            && v.is_finite()
        {
            *slot = Some(v);
            return 1;
        }
        *d = None;
        0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn shirt_load_end(frontier: u32) -> u32 {
    let Some(row) = DRAFT.take() else {
        return 0;
    };
    if row.contains(&None) {
        return 0;
    }
    let Some(people) = record::decode(row.map(Option::unwrap_or_default), frontier.min(63)) else {
        return 0;
    };
    LAUNDRY.replace(people);
    1
}
