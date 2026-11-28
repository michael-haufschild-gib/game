//! A single slatted seat, chained between two claims on a rolling deck.
mod bench;
mod fixtures;
mod record;
mod roll;
mod station;
use record::{Room, WIDTH};
pub(crate) use station::attach;
use std::cell::{Cell, RefCell};
thread_local! {
    static OFFICE:Cell<Room>=const{Cell::new(Room::first())};
    static PREVIEW:Cell<Option<Room>>=const{Cell::new(None)};
    static DRAFT:RefCell<Option<[Option<f32>;WIDTH]>>=const{RefCell::new(None)};
}
fn live() -> Room {
    PREVIEW.get().unwrap_or_else(|| OFFICE.get())
}
#[unsafe(no_mangle)]
pub extern "C" fn seat_reset() {
    OFFICE.set(Room::first());
    PREVIEW.set(None);
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn seat_get(i: usize) -> f32 {
    live().value(i)
}
#[unsafe(no_mangle)]
pub extern "C" fn seat_saved(i: usize) -> f32 {
    OFFICE.get().fields().get(i).copied().unwrap_or_default()
}
#[unsafe(no_mangle)]
pub extern "C" fn seat_step(dt: f32) {
    if !dt.is_finite() || dt <= 0. {
        return;
    }
    let t = dt.min(0.1);
    let n = (t * 120.).ceil() as u8;
    let mut body = live();
    for _ in 0..n {
        body.bench.drive(t / f32::from(n));
        body.ferry.drive(body.bench, t / f32::from(n));
    }
    if PREVIEW.get().is_some() {
        PREVIEW.set(Some(body));
    } else {
        OFFICE.set(body);
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn seat_load_begin() {
    DRAFT.replace(Some([None; WIDTH]));
}
#[unsafe(no_mangle)]
pub extern "C" fn seat_load_value(i: usize, v: f32) -> u32 {
    DRAFT.with_borrow_mut(|draft| {
        if let Some(entry) = draft.as_mut().and_then(|f| f.get_mut(i))
            && v.is_finite()
            && entry.is_none()
        {
            *entry = Some(v);
            return 1;
        }
        *draft = None;
        0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn seat_load_end(frontier: u32) -> u32 {
    let Some(data) = DRAFT.take() else {
        return 0;
    };
    if data.contains(&None) {
        return 0;
    }
    let Some(r) = Room::restore(data.map(Option::unwrap_or_default), frontier) else {
        return 0;
    };
    seat_reset();
    OFFICE.set(r);
    1
}
