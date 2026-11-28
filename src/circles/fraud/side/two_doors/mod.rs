//! Two relief addresses can be correctly printed from a wrongly pasted street bill.
mod fittings;
mod forme;
mod record;
mod station;
mod street;
use crate::core::props::Point;
use record::WIDTH;
pub(crate) use station::attach;
use std::cell::{Cell, RefCell};
use street::Street;
const VIOLA_X: usize = WIDTH;
const MINO_X: usize = WIDTH + 1;
const FAILURE: usize = WIDTH + 2;
const EVENT: usize = WIDTH + 3;
const REVISION: usize = WIDTH + 4;
const WRONG_DAY: usize = WIDTH + 5;
type Grasp = (usize, u16, Point, Street);
thread_local! {
    static STREET:Cell<Street>=const{Cell::new(Street::new())};
    static HAND:Cell<Option<Grasp>>=const{Cell::new(None)};
    static DRAFT:RefCell<Option<[Option<f32>;WIDTH+1]>>=const{RefCell::new(None)};
}
#[unsafe(no_mangle)]
pub extern "C" fn door_reset() {
    STREET.set(Street::new());
    HAND.set(None);
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn door_step(dt: f32, paired: u32, certificates: u32) {
    if !dt.is_finite() || dt <= 0. {
        return;
    }
    let mut s = STREET.get();
    s.paired |= paired == 1;
    s.certificates |= certificates == 1;
    s.step(dt.min(0.1));
    STREET.set(s);
}
#[unsafe(no_mangle)]
pub extern "C" fn door_read(i: usize) -> f32 {
    let s = STREET.get();
    match i {
        VIOLA_X => s.hand_x(0),
        MINO_X => s.hand_x(1),
        FAILURE => s.failure.into(),
        EVENT => s.event.into(),
        REVISION => s.revision as f32,
        WRONG_DAY => s.wrong_day.into(),
        _ => s.fields().get(i).copied().unwrap_or(0.),
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn door_saved(i: usize) -> f32 {
    let mut s = STREET.get();
    if i == WIDTH {
        return s.wrong_day.into();
    }
    if let Some((_, k, _, before)) = HAND.get() {
        match k {
            3200 | 3203 => s.fold = before.fold,
            3206 => s.support = before.support,
            3207 => {
                s.peel = before.peel;
                s.buckle = before.buckle;
            }
            3208 | 3209 => s.offset = before.offset,
            3213 => s.day = before.day,
            _ => {}
        }
    }
    s.fields().get(i).copied().unwrap_or(0.)
}
#[unsafe(no_mangle)]
pub extern "C" fn door_load_begin() {
    DRAFT.replace(Some([None; WIDTH + 1]));
}
#[unsafe(no_mangle)]
pub extern "C" fn door_load_value(i: usize, v: f32) -> u32 {
    DRAFT.with_borrow_mut(|b| {
        if let Some(p) = b.as_mut().and_then(|a| a.get_mut(i))
            && p.is_none()
            && v.is_finite()
        {
            *p = Some(v);
            return 1;
        }
        *b = None;
        0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn door_load_end(frontier: u32) -> u32 {
    let Some(v) = DRAFT.take() else { return 0 };
    if v[..WIDTH].contains(&None) {
        return 0;
    }
    let base = std::array::from_fn(|i| v[i].unwrap_or_default());
    let Some(mut s) = Street::decode(base, frontier) else {
        return 0;
    };
    let Some(day) = crate::core::checkpoint::slot(v[WIDTH].unwrap_or_default(), 7) else {
        return 0;
    };
    if day != 0 && (day == 4 || s.route != 2 || !s.clipped) {
        return 0;
    }
    s.wrong_day = day;
    STREET.set(s);
    HAND.set(None);
    1
}
