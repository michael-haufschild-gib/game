//! The memory of the soldier's parcel travels through the ash wood.
//! The archive of the official blanket/perch decision stays in the drama.
mod branches;
mod fittings;
mod load;
mod record;
mod station;
use branches::site;
use load::Wood;
pub use record::{woodland_load_begin, woodland_load_end, woodland_load_value};
pub(crate) use station::attach;
use std::cell::Cell;
thread_local! {
    static WORK:Cell<Wood>=const{Cell::new(Wood::new())};
    static LEFT:Cell<f32>=const{Cell::new(0.)};
    static HAND:Cell<Option<(u16,f32)>>=const{Cell::new(None)};
}
fn public() -> Wood {
    let mut wood = WORK.get();
    if let Some((k, x)) = HAND.get() {
        fittings::shift(&mut wood, k, x);
    }
    wood
}
#[unsafe(no_mangle)]
pub extern "C" fn woodland_reset() {
    WORK.set(Wood::new());
    LEFT.set(0.);
    HAND.set(None);
    record::discard();
}
#[unsafe(no_mangle)]
pub extern "C" fn woodland_wake(world_x: f32, strength: f32) {
    if !world_x.is_finite() || !strength.is_finite() || world_x < 0. {
        return;
    }
    let scene = (world_x / 960.) as u32;
    if let Some(s) = site(scene) {
        let mut w = WORK.get();
        w.groves[s].wake(s, world_x - scene as f32 * 960., strength);
        WORK.set(w);
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn woodland_branch(scene: u32, limb: u32, velocity: u32) -> f32 {
    let Some(s) = site(scene) else {
        return 0.;
    };
    if limb > 2 {
        return 0.;
    }
    let g = WORK.get().groves[s];
    if velocity == 0 {
        g.angle(limb as usize)
    } else {
        g.velocity(limb as usize)
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn woodland_lamp(x: f32) {
    if (305. ..=476.).contains(&x) {
        let mut w = WORK.get();
        w.light = x;
        WORK.set(w);
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn woodland_boards(mask: u32, choice: u32) {
    if mask > 3 || choice > 2 {
        return;
    }
    let mut w = WORK.get();
    w.boards = mask as u8;
    w.choice = choice as u8;
    WORK.set(w);
}
#[unsafe(no_mangle)]
pub extern "C" fn woodland_step(dt: f32) {
    if !dt.is_finite() || dt <= 0. {
        return;
    }
    let mut left = LEFT.get() + dt.min(0.1);
    const FIX: f32 = 1. / 120.;
    let mut w = WORK.get();
    let at = w.pivot;
    let anchor = w.snare;
    if let Some((fittings::BEARING, x)) = HAND.get() {
        w.pivot = x;
    }
    if let Some((fittings::NOOSE, _)) = HAND.get() {
        w.snare = 0;
    }
    while left + f32::EPSILON >= FIX {
        w.advance(FIX);
        left -= FIX;
    }
    w.pivot = at;
    w.snare = anchor;
    LEFT.set(left.max(0.));
    WORK.set(w);
}
#[unsafe(no_mangle)]
pub extern "C" fn woodland_read(i: u32) -> f32 {
    let w = public();
    match i {
        9 => w.projection(),
        10 => w.band(),
        11 => w.ready().into(),
        12 => w.boards.into(),
        13 => w.choice.into(),
        14 => w.registered().into(),
        15 => w.light,
        _ => record::field(w, i),
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn woodland_saved(i: u32) -> f32 {
    record::field(WORK.get(), i)
}
