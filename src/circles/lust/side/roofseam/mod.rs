//! A wet sail takes the load from a woman's shoulder at the kitchen door.
mod rain;
mod record;
mod station;
mod work;
use crate::core::props::Point;
use record::WIDTH;
pub(crate) use station::attach;
use std::cell::{Cell, RefCell};
use work::Shift;
#[derive(Clone, Copy)]
struct Trial {
    kind: u16,
    at: Point,
}
thread_local! {
    static HOUSE:Cell<Shift>=const{Cell::new(Shift::new())};
    static HAND:Cell<Option<Trial>>=const{Cell::new(None)};
    static DRAFT:RefCell<Option<[Option<f32>;WIDTH]>>=const{RefCell::new(None)};
}
#[unsafe(no_mangle)]
pub extern "C" fn roof_reset() {
    HOUSE.set(Shift::new());
    HAND.take();
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn roof_step(seconds: f32, released: u32) {
    if !(0. ..=0.2).contains(&seconds) || seconds == 0. || released > 1 {
        return;
    }
    let mut s = HOUSE.get();
    if s.stage == 0 && released == 1 {
        s.stage = 1;
    }
    let turn = HAND.get().filter(|t| t.kind < 3602).map(station::setting);
    let n = (seconds * 120.).ceil() as u8;
    for _ in 0..n {
        s.tick(seconds / f32::from(n), turn);
    }
    HOUSE.set(s);
}
#[unsafe(no_mangle)]
pub extern "C" fn roof_sill(x: f32) -> f32 {
    work::floor(if x.is_finite() {
        x.clamp(-160., 165.)
    } else {
        work::START
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn roof_read(i: usize) -> f32 {
    let s = HOUSE.get();
    match i {
        19 => s.cloth.shoulder(),
        20 => s.hand().x,
        21 => s.hand().y,
        22 => s.scoop().x,
        23 => s.scoop().y,
        24 => work::floor(s.x),
        25 => HAND
            .get()
            .filter(|t| t.kind < 3602)
            .map_or(s.cloth.setting, station::setting),
        26 | 27 => {
            let p = HAND
                .get()
                .filter(|t| t.kind == 3602)
                .map_or(s.scoop(), |t| t.at);
            if i == 26 { p.x } else { p.y }
        }
        28 => s.ember().x,
        29 => s.ember().y,
        30 => s.bearing(),
        _ => record::field(s, i),
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn roof_load_begin() {
    DRAFT.replace(Some([None; WIDTH]));
}
#[unsafe(no_mangle)]
pub extern "C" fn roof_load_value(i: usize, v: f32) -> u32 {
    DRAFT.with_borrow_mut(|row| {
        if let Some(slot) = row.as_mut().and_then(|a| a.get_mut(i))
            && slot.is_none()
            && v.is_finite()
        {
            *slot = Some(v);
            return 1;
        }
        *row = None;
        0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn roof_load_end(frontier: u32) -> u32 {
    let Some(row) = DRAFT.take() else {
        return 0;
    };
    if row.contains(&None) {
        return 0;
    }
    let Some(s) = record::read(row.map(Option::unwrap_or_default), frontier) else {
        return 0;
    };
    HOUSE.set(s);
    HAND.take();
    1
}
