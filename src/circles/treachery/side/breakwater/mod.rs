//! A fragile three-leaf ice crossing shared by both real walking bodies.
mod cart;
mod ice;
mod record;
mod station;
mod stock;
mod yard;
use crate::physics::traverse::{actor_get, guide_get};
use ice::{DECK, ORIGIN};
use record::SIZE;
pub(crate) use station::attach;
use std::cell::{Cell, RefCell};
use yard::{Foot, Yard};

thread_local! {
    static BAY:Cell<Yard>=const{Cell::new(Yard::new())};
    static HELD:Cell<Option<f32>>=const{Cell::new(None)};
    static DRAFT:RefCell<Option<[Option<f32>;SIZE]>>=const{RefCell::new(None)};
    static ACCUM:Cell<f32>=const{Cell::new(0.)};
    static WARN:Cell<bool>=const{Cell::new(false)};
    static SOUND:Cell<(u32,u8,f32,f32)>=const{Cell::new((0,0,0.,0.))};
    static REVISION:Cell<u32>=const{Cell::new(1)};
}
fn active(mut y: Yard) -> Yard {
    if let Some(t) = HELD.get() {
        y.tension = t;
    }
    y
}
fn foot(get: extern "C" fn(u32) -> f32, mass: f32) -> Foot {
    let mode = get(4) as u32;
    Foot {
        x: get(0) - ORIGIN,
        y: get(1),
        mass,
        planted: matches!(mode, 0..=2 | 8),
    }
}
fn sound(tone: u8, x: f32, gain: f32) {
    let sequence = SOUND.get().0.wrapping_add(1);
    SOUND.set((sequence, tone, ORIGIN + x, gain.clamp(0., 1.)));
}
pub(crate) fn segment(left: f32, right: f32) -> Option<(f32, f32)> {
    let y = BAY.get();
    y.sheets.segment(left, right, y.cover)
}
fn revise() {
    REVISION.set(REVISION.get().wrapping_add(1));
}

#[unsafe(no_mangle)]
pub extern "C" fn breakwater_reset(old_pit: u32) {
    let mut y = Yard::new();
    if old_pit == 1 {
        y.sheets.broken = true;
        y.salvage = 2;
    }
    BAY.set(y);
    HELD.set(None);
    DRAFT.take();
    ACCUM.set(0.);
    WARN.set(false);
    SOUND.set((0, 0, 0., 0.));
    revise();
}
#[unsafe(no_mangle)]
pub extern "C" fn breakwater_revision() -> u32 {
    REVISION.get()
}
#[unsafe(no_mangle)]
pub extern "C" fn breakwater_read(field: u32) -> f32 {
    let y = active(BAY.get());
    match field {
        0..=14 => BAY.get().save()[field as usize],
        16 => y.guide(),
        17 => y.strain(),
        18 => y.tension,
        19..=21 => y.sheets.stress[(field - 19) as usize],
        26..=28 => y.sheets.peaks[(field - 26) as usize],
        22 => SOUND.get().0 as f32,
        23 => f32::from(SOUND.get().1),
        24 => SOUND.get().2,
        25 => SOUND.get().3,
        _ => 0.,
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn breakwater_step(dt: f32, burden: f32) {
    if !dt.is_finite() || !burden.is_finite() || dt <= 0. {
        return;
    }
    let mara = foot(actor_get, 0.90 + burden.clamp(0., 1.) * 0.26);
    let silvio = foot(guide_get, 1.04);
    let saved = BAY.get();
    let mut y = active(saved);
    let mut elapsed = ACCUM.get() + dt.min(0.1);
    while elapsed + f32::EPSILON >= 1. / 120. {
        let (broke, shard) = y.advance(1. / 120., &mara, &silvio);
        if HELD.get().is_none() {
            y.land(&silvio);
        }
        if broke {
            sound(2, ice::CENTRE, 0.93);
        }
        if shard {
            sound(3, y.sledge, 0.70);
        }
        elapsed -= 1. / 120.;
    }
    if y.strain() > 0.67 && !WARN.get() && !y.sheets.broken {
        sound(1, y.focus(), y.strain() * 0.65);
        WARN.set(true);
    }
    if y.strain() < 0.34 {
        WARN.set(false);
    }
    let changed = y.sheets.broken != saved.sheets.broken
        || (0..3).any(|i| (y.sheets.bend[i] - saved.sheets.bend[i]).abs() > 0.001);
    if changed {
        revise();
    }
    y.tension = saved.tension;
    BAY.set(y);
    ACCUM.set(elapsed.max(0.));
}
#[unsafe(no_mangle)]
pub extern "C" fn breakwater_load_begin() {
    DRAFT.replace(Some([None; SIZE]));
}
#[unsafe(no_mangle)]
pub extern "C" fn breakwater_load_value(i: usize, val: f32) -> u32 {
    DRAFT.with_borrow_mut(|d| {
        if let Some(slot) = d.as_mut().and_then(|fields| fields.get_mut(i))
            && val.is_finite()
            && slot.is_none()
        {
            *slot = Some(val);
            return 1;
        }
        *d = None;
        0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn breakwater_load_end(frontier: u32) -> u32 {
    let Some(data) = DRAFT.take() else { return 0 };
    if data.contains(&None) {
        return 0;
    }
    let Some(y) = Yard::restore(data.map(Option::unwrap_or_default), frontier) else {
        return 0;
    };
    breakwater_reset(0);
    BAY.set(y);
    1
}
fn below_net() -> bool {
    [actor_get as extern "C" fn(u32) -> f32, guide_get]
        .into_iter()
        .any(|f| {
            let x = f(0) - ORIGIN;
            (758.0..870.).contains(&x) && f(1) > DECK + 19.
        })
}

fn can_unseat(y: Yard) -> bool {
    if y.route != 0 || (758.0..870.).contains(&y.sledge) {
        return false;
    }
    [actor_get(0), guide_get(0)]
        .into_iter()
        .all(|x| !(758.0..870.).contains(&(x - ORIGIN)))
}
