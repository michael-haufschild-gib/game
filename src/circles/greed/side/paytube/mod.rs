//! A public coin's first knock arrives at an empty saucer through an oak rod.
//! The private drawer receives the same piece on a different, later impact.
use crate::core::props::Point;
use std::cell::{Cell, RefCell};
mod fittings;
mod office;
mod race;
mod record;
mod station;
use office::Office;
use record::WIDTH;
pub(crate) use station::attach;
thread_local! {
    static OFFICE:Cell<Office>=const{Cell::new(Office::new())};
    static HAND:Cell<Option<(u16,Point)>>=const{Cell::new(None)};
    static DRAFT:RefCell<Option<[Option<f32>;WIDTH]>>=const{RefCell::new(None)};
}
#[unsafe(no_mangle)]
pub extern "C" fn paytube_reset() {
    OFFICE.set(Office::new());
    HAND.set(None);
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn paytube_get(i: usize) -> f32 {
    if i == 30 {
        let o = OFFICE.get();
        let in_box = HAND
            .get()
            .filter(|(k, _)| *k == 2709)
            .map_or(o.lamp_bay == 0, |(_, at)| {
                at.distance(fittings::CANDLE) < 7.
            });
        return if in_box && o.ending != 2 { o.flame } else { 0. };
    }
    OFFICE.get().field(i)
}
#[unsafe(no_mangle)]
pub extern "C" fn paytube_saved(i: usize) -> f32 {
    OFFICE.get().saved().get(i).copied().unwrap_or_default()
}
#[unsafe(no_mangle)]
pub extern "C" fn paytube_step(dt: f32, witnessed: u32, scene: u32) {
    if !dt.is_finite() || dt <= 0. {
        return;
    }
    let mut r = OFFICE.get();
    r.opened |= witnessed == 1;
    if scene >= 29 && r.ending > 0 {
        r.landing = true;
        r.departing = 1.;
    }
    if r.opened {
        let held = HAND.get().and_then(|(k, at)| (k == 2709).then_some(at));
        let t = dt.min(0.1);
        let n = (t * 120.).ceil() as u8;
        for _ in 0..n {
            r.step(t / f32::from(n), held);
        }
    }
    OFFICE.set(r);
}
#[unsafe(no_mangle)]
pub extern "C" fn paytube_load_begin() {
    DRAFT.replace(Some([None; WIDTH]));
}
#[unsafe(no_mangle)]
pub extern "C" fn paytube_load_value(i: usize, v: f32) -> u32 {
    DRAFT.with_borrow_mut(|d| {
        if let Some(f) = d.as_mut().and_then(|s| s.get_mut(i))
            && v.is_finite()
            && f.is_none()
        {
            *f = Some(v);
            return 1;
        }
        *d = None;
        0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn paytube_load_end(frontier: u32) -> u32 {
    let Some(v) = DRAFT.take() else {
        return 0;
    };
    if v.contains(&None) {
        return 0;
    }
    let Some(r) = Office::restore(v.map(Option::unwrap_or_default), frontier) else {
        return 0;
    };
    paytube_reset();
    OFFICE.set(r);
    1
}
