//! What could be seen from either side of the clerk's working seat.
mod fittings;
mod optics;
mod record;
mod state;
use crate::core::props::Point;
pub(crate) use fittings::attach;
use optics::{OAK, ORIGIN};
pub use record::{chair_load, chair_save};
use state::{Chair, Company};
use std::cell::Cell;

thread_local! {
    static SEAT:Cell<Chair>=const{Cell::new(Chair::NEW)};
    static LIVE:Cell<Company>=const{Cell::new(Company::BLANK)};
    static HAND:Cell<Option<f32>>=const{Cell::new(None)};
}
fn company() -> Company {
    use crate::physics::traverse::{actor_get as a, guide_get as g};
    let x = a(0) - ORIGIN;
    let feet = a(1);
    crate::core::world::WORLD.with_borrow(|w| {
        let site = w.retained(38);
        let point = |i| site.and_then(|r| r.prop(i)).map(|p| p.at);
        Company {
            eye: Point::new(x, feet - if a(4) == 8. { 63. } else { 89. }),
            sole: feet,
            guide: g(0) - ORIGIN,
            heels: g(1),
            seat: point(2).map_or(370., |p| p.x),
            lamp: point(0).unwrap_or(Company::BLANK.lamp),
            registered: site.is_some_and(|r| r.meter(3) > 0.),
        }
    })
}
fn posed() -> Chair {
    let mut c = SEAT.get();
    if let Some(v) = HAND.get() {
        c.shoe = v;
    }
    c
}
pub(crate) fn tread(wx: f32, feet: f32) -> Option<(f32, f32, f32, f32)> {
    let x = wx - ORIGIN;
    let c = SEAT.get();
    let entrance =
        (c.side == 1 && x < optics::WEST + 18.) || (c.side == 2 && x > optics::EAST - 18.);
    if c.side == 0 || !(feet > 426. || entrance) {
        return None;
    }
    let (left, right, from, to) = optics::slope(x)?;
    Some((ORIGIN + left, ORIGIN + right, from, to))
}
#[unsafe(no_mangle)]
pub extern "C" fn chair_reset() {
    SEAT.set(Chair::NEW);
    LIVE.set(Company::BLANK);
    HAND.set(None);
}
#[unsafe(no_mangle)]
pub extern "C" fn chair_step(dt: f32, scene: u32, confessed: u32) {
    if scene != 38 || !dt.is_finite() || dt <= 0. {
        return;
    }
    let live = company();
    LIVE.set(live);
    let mut c = SEAT.get();
    if c.phase >= 3 && confessed == 1 {
        c.sworn = true;
    }
    let step = dt.min(0.1);
    let n = (step * 120.).ceil() as u32;
    for _ in 0..n {
        c.advance(step / n as f32, live);
    }
    SEAT.set(c);
}
#[unsafe(no_mangle)]
pub extern "C" fn chair_read(field: u32) -> f32 {
    let c = posed();
    let live = LIVE.get();
    let (top, bottom) = optics::edge(c.load, c.shoe);
    match field {
        0 => c.phase.into(),
        1 => c.views.into(),
        2 => c.side.into(),
        3 => c.load,
        4 => c.sat,
        5 => c.clerk,
        6 => c.shoe,
        7 => c.sworn.into(),
        8 => live.seat,
        9 => live.eye.x,
        10 => live.eye.y,
        11 => c.lit(live).into(),
        12 => c.visible(live).into(),
        13 => top,
        14 => bottom,
        15 => optics::ray(live.eye).unwrap_or(-1.),
        16 => OAK,
        17 => live.lamp.x,
        18 => optics::passes(Point::new(live.seat, 359.), c.load, c.shoe).into(),
        19 => optics::ray(live.lamp).unwrap_or(-1.),
        20 => optics::FAR.x,
        21 => optics::FAR.y,
        _ => 0.,
    }
}
