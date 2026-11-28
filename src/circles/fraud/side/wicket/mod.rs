//! The two faces of a city counter. The stable cut can be saved or resumed
//! while a second copy follows the hand, including its moving paper and beam.
mod counter;
mod desk;
mod fittings;
mod record;
mod station;

use record::{WIDTH, Wicket};
pub(crate) use station::attach;
use std::cell::{Cell, RefCell};

thread_local! {
    static OFFICE:Cell<Wicket>=const{Cell::new(Wicket::initial())};
    static PREVIEW:Cell<Option<Wicket>>=const{Cell::new(None)};
    static ACCUM:Cell<f32>=const{Cell::new(0.)};
    static DRAFT:RefCell<Option<[Option<f32>;WIDTH]>>=const{RefCell::new(None)};
}
fn current() -> Wicket {
    PREVIEW.get().unwrap_or_else(|| OFFICE.get())
}
#[unsafe(no_mangle)]
pub extern "C" fn wicket_reset() {
    OFFICE.set(Wicket::initial());
    PREVIEW.set(None);
    ACCUM.set(0.);
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn wicket_get(i: usize) -> f32 {
    current().fields().get(i).copied().unwrap_or_default()
}
#[unsafe(no_mangle)]
pub extern "C" fn wicket_saved(i: usize) -> f32 {
    OFFICE.get().fields().get(i).copied().unwrap_or_default()
}
#[unsafe(no_mangle)]
pub extern "C" fn wicket_step(dt: f32) {
    if !dt.is_finite() || dt <= 0. {
        return;
    }
    let mut w = current();
    let mut time = ACCUM.get() + dt.min(0.1);
    const FRAME: f32 = 1. / 120.;
    while time + f32::EPSILON >= FRAME {
        w.desk.advance(FRAME);
        w.counter.advance(FRAME);
        time -= FRAME;
    }
    ACCUM.set(time.max(0.));
    if PREVIEW.get().is_some() {
        PREVIEW.set(Some(w));
    } else {
        OFFICE.set(w);
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn wicket_load_begin() {
    DRAFT.replace(Some([None; WIDTH]));
}
#[unsafe(no_mangle)]
pub extern "C" fn wicket_load_value(i: usize, v: f32) -> u32 {
    DRAFT.with_borrow_mut(|draft| {
        let slot = draft.as_mut().and_then(|d| d.get_mut(i));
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
pub extern "C" fn wicket_load_end(frontier: u32) -> u32 {
    let Some(f) = DRAFT.take() else {
        return 0;
    };
    if f.contains(&None) {
        return 0;
    }
    let Some(w) = Wicket::restore(f.map(Option::unwrap_or_default), frontier) else {
        return 0;
    };
    wicket_reset();
    OFFICE.set(w);
    1
}
