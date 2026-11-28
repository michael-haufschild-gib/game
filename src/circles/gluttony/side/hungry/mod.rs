//! One spoon of the seventeen wetting the standing ladle clings to its rolled edge.
mod fittings;
mod meal;
mod record;
use crate::core::props::Point;
pub(crate) use fittings::attach;
use meal::Meal;
use std::cell::{Cell, RefCell};
pub(super) const WIDTH: usize = 21;
thread_local! {
    static MEAL:Cell<Meal>=const{Cell::new(Meal::fresh())};
    static HAND:Cell<Option<(u16,Point)>>=const{Cell::new(None)};
    static DRAFT:RefCell<Option<[Option<f32>;WIDTH]>>=const{RefCell::new(None)};
}
pub(crate) fn pour(level: f32, aligned: bool) -> f32 {
    let mut batch = MEAL.get();
    let new = batch.pour(level, aligned);
    MEAL.set(batch);
    new
}
#[unsafe(no_mangle)]
pub extern "C" fn hungry_reset() {
    MEAL.set(Meal::fresh());
    HAND.set(None);
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn hungry_step(dt: f32, served: u32, at_window: u32) {
    if !dt.is_finite() || dt <= 0. {
        return;
    }
    let mut b = MEAL.get();
    b.served |= served == 1;
    let dt = dt.min(0.1);
    let n = (dt * 120.).ceil() as u8;
    for _ in 0..n {
        b.advance(dt / f32::from(n), HAND.get(), at_window == 1);
    }
    MEAL.set(b);
}
#[unsafe(no_mangle)]
pub extern "C" fn hungry_read(i: usize) -> f32 {
    let b = MEAL.get();
    match i {
        21 => b.drop_at().x,
        22 => b.drop_at().y,
        _ => b.fields().get(i).copied().unwrap_or(0.),
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn hungry_load_begin() {
    DRAFT.replace(Some([None; WIDTH]));
}
#[unsafe(no_mangle)]
pub extern "C" fn hungry_load_value(i: usize, v: f32) -> u32 {
    DRAFT.with_borrow_mut(|draft| {
        if let Some(slot) = draft.as_mut().and_then(|r| r.get_mut(i))
            && slot.is_none()
            && v.is_finite()
        {
            *slot = Some(v);
            return 1;
        }
        *draft = None;
        0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn hungry_load_end(frontier: u32) -> u32 {
    let Some(v) = DRAFT.take() else {
        return 0;
    };
    if v.contains(&None) {
        return 0;
    }
    let Some(batch) = Meal::restore(v.map(Option::unwrap_or_default), frontier) else {
        return 0;
    };
    hungry_reset();
    MEAL.set(batch);
    1
}

#[cfg(test)]
mod tests;
