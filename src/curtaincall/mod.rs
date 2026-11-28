//! The original brake arrests one picture across both sides of the vessel.
//! The present chest and its loose cover keep their own geometry and load.
mod cargo;
mod checkpoint;
mod fittings;
mod rig;
mod station;
use rig::{Rig, WIDTH};
pub(crate) use station::attach;
use std::cell::{Cell, RefCell};
thread_local! {
    static HOUSE:Cell<Rig>=const{Cell::new(Rig::first())};
    static HAND:Cell<Option<Rig>>=const{Cell::new(None)};
    static LOAD:RefCell<Option<[Option<f32>;WIDTH]>>=const{RefCell::new(None)};
    static LIGHT:Cell<bool>=const{Cell::new(false)};
    static BOARDS:Cell<bool>=const{Cell::new(false)};
    static DRAW:Cell<Option<f32>>=const{Cell::new(None)};
}
fn live() -> Rig {
    HAND.get().unwrap_or_else(|| HOUSE.get())
}
#[unsafe(no_mangle)]
pub extern "C" fn curtain_reset() {
    HOUSE.set(Rig::first());
    HAND.set(None);
    LOAD.take();
    DRAW.set(None);
    LIGHT.set(false);
    BOARDS.set(false);
}
#[unsafe(no_mangle)]
pub extern "C" fn curtain_get(i: usize) -> f32 {
    live().read(i)
}
#[unsafe(no_mangle)]
pub extern "C" fn curtain_saved(i: usize) -> f32 {
    HOUSE.get().fields().get(i).copied().unwrap_or_default()
}
#[unsafe(no_mangle)]
pub extern "C" fn curtain_step(dt: f32, lamp: u32, boards: u32) {
    LIGHT.set(lamp == 1);
    BOARDS.set(boards == 1);
    if !dt.is_finite() || dt <= 0. {
        return;
    }
    let mut r = live();
    let time = dt.min(0.1);
    let n = (time * 120.).ceil() as u8;
    let target = DRAW.get().unwrap_or(f32::from(u8::from(r.stayed)));
    for _ in 0..n {
        r.drive(time / f32::from(n), target);
    }
    if HAND.get().is_some() {
        HAND.set(Some(r));
    } else {
        HOUSE.set(r);
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn curtain_load_begin() {
    LOAD.replace(Some([None; WIDTH]));
}
#[unsafe(no_mangle)]
pub extern "C" fn curtain_load_value(i: usize, v: f32) -> u32 {
    LOAD.with_borrow_mut(|draft| {
        if let Some(cell) = draft.as_mut().and_then(|f| f.get_mut(i))
            && cell.is_none()
            && v.is_finite()
        {
            *cell = Some(v);
            return 1;
        }
        *draft = None;
        0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn curtain_load_end(frontier: u32) -> u32 {
    let Some(data) = LOAD.take() else {
        return 0;
    };
    if data.contains(&None) {
        return 0;
    }
    let Some(r) = Rig::load(data.map(Option::unwrap_or_default), frontier) else {
        return 0;
    };
    curtain_reset();
    HOUSE.set(r);
    1
}
