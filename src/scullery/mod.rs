//! The kitchen apron shares one continuous course across its two physical
//! rooms. The stable record is separate from a hand's uncommitted preview.
mod course;
mod fittings;
mod record;
mod station;

use course::{Course, WIDTH};
pub(crate) use station::attach;
use std::cell::{Cell, RefCell};

thread_local! {
    static COURSE:Cell<Course>=const{Cell::new(Course::initial())};
    static PREVIEW:Cell<Option<Course>>=const{Cell::new(None)};
    static DRAFT:RefCell<Option<[Option<f32>;WIDTH]>>=const{RefCell::new(None)};
}
fn current() -> Course {
    PREVIEW.get().unwrap_or_else(|| COURSE.get())
}
#[unsafe(no_mangle)]
pub extern "C" fn scullery_reset() {
    COURSE.set(Course::initial());
    PREVIEW.set(None);
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn scullery_get(i: usize) -> f32 {
    current().read(i)
}
#[unsafe(no_mangle)]
pub extern "C" fn scullery_saved(i: usize) -> f32 {
    COURSE.get().fields().get(i).copied().unwrap_or_default()
}
#[unsafe(no_mangle)]
pub extern "C" fn scullery_step(dt: f32) {
    if dt <= 0. || !dt.is_finite() {
        return;
    }
    let mut c = current();
    let time = dt.min(0.1);
    let n = (time * 120.).ceil() as u8;
    for _ in 0..n {
        c.advance(time / f32::from(n));
    }
    if PREVIEW.get().is_some() {
        PREVIEW.set(Some(c));
    } else {
        COURSE.set(c);
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn scullery_load_begin() {
    DRAFT.replace(Some([None; WIDTH]));
}
#[unsafe(no_mangle)]
pub extern "C" fn scullery_load_value(i: usize, v: f32) -> u32 {
    DRAFT.with_borrow_mut(|draft| {
        let slot = draft.as_mut().and_then(|a| a.get_mut(i));
        if let Some(s) = slot
            && s.is_none()
            && v.is_finite()
        {
            *s = Some(v);
            return 1;
        }
        *draft = None;
        0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn scullery_load_end(frontier: u32) -> u32 {
    let Some(data) = DRAFT.take() else {
        return 0;
    };
    if data.contains(&None) {
        return 0;
    }
    let Some(c) = Course::restore(data.map(Option::unwrap_or_default), frontier) else {
        return 0;
    };
    scullery_reset();
    COURSE.set(c);
    1
}
