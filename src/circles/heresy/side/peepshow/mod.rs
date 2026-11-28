//! Mara occupies two sightlines. Silvio must load the same short board and
//! strike the freed drinking glass himself before returning to the burnt book.
mod fittings;
mod glass;
mod optics;
mod restore;
use crate::core::props::Point;
pub(crate) use fittings::attach;
use glass::{Stand, lever};
use optics::{OLD, REST, SECOND};
pub use restore::{peep_reset, peep_restore, peep_saved};
use std::cell::Cell;

const ORIGIN: f32 = 40. * 960.;
#[derive(Clone, Copy)]
struct BoxState {
    rest: f32,
    free: bool,
    seen: u8,
    trial: u8,
    stand: Stand,
    eye: f32,
}
impl Default for BoxState {
    fn default() -> Self {
        Self {
            rest: OLD,
            free: false,
            seen: 0,
            trial: 0,
            stand: Stand::default(),
            eye: OLD,
        }
    }
}
thread_local! {
    static BOX: Cell<BoxState> = Cell::new(BoxState::default());
    static HAND: Cell<Option<(u32,Point)>> = const { Cell::new(None) };
}
fn foot(get: extern "C" fn(u32) -> f32) -> Point {
    Point::new(get(0) - ORIGIN, get(1))
}
impl BoxState {
    fn cheek(self) -> f32 {
        HAND.get()
            .filter(|(id, _)| *id == 0)
            .map_or(self.rest, |(_, p)| (p.x - REST).clamp(OLD, SECOND))
    }
    fn observe(&mut self, mara: Point) {
        let cheek = self.cheek();
        self.eye = mara.x.clamp(OLD - 12., SECOND + 11.);
        if (mara.x - cheek).abs() > 3.5 || !(419. ..=432.).contains(&mara.y) {
            return;
        }
        if (mara.x - OLD).abs() < 3. && optics::visible(mara.x) == 0 {
            self.seen = self.seen.max(1);
        }
        if self.seen >= 1 && optics::visible(mara.x) == 2 {
            self.seen = 2;
        }
    }
    fn witness(&mut self, silvio: Point, mara: Point, rang: bool) {
        if self.trial == 4 {
            return;
        }
        if self.trial == 0 && self.seen == 2 && self.free && mara.x > SECOND + 29. {
            self.trial = 1;
        }
        if self.trial == 1 && (silvio.x - OLD).abs() < 2.5 && self.stand.angle < 0.026 {
            self.trial = 2;
        }
        if self.trial == 2
            && rang
            && lever(silvio.x, silvio.y) > 0.25
            && lever(mara.x, mara.y) == 0.
        {
            self.trial = 3;
        }
        if self.trial == 3 && (silvio.x - SECOND).abs() < 3. && optics::visible(silvio.x) == 2 {
            self.trial = 4;
        }
        if (1..=3).contains(&self.trial) {
            self.eye = silvio.x.clamp(OLD, SECOND);
            self.rest = self.eye;
        }
        if self.trial == 2 && (silvio.x - SECOND).abs() < 2. && self.stand.glass <= -0.0659 {
            self.trial = 1;
        }
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn peep_step(dt: f32) {
    if !dt.is_finite() || dt <= 0. {
        return;
    }
    let mara = foot(crate::physics::traverse::actor_get);
    let guide = foot(crate::physics::traverse::guide_get);
    let mut s = BOX.get();
    let load = lever(mara.x, mara.y) + lever(guide.x, guide.y);
    let mut remaining = dt.min(0.1);
    let mut rang = false;
    while remaining > 0. {
        let step = remaining.min(1. / 120.);
        rang |= s.stand.advance(step, load, !s.free);
        remaining -= step;
    }
    s.observe(mara);
    s.witness(guide, mara, rang);
    BOX.set(s);
}
pub(crate) fn toe() -> f32 {
    423. + (glass::TOE - glass::PIVOT) * BOX.get().stand.angle.tan()
}
#[unsafe(no_mangle)]
pub extern "C" fn peep_get(field: u32) -> f32 {
    let s = BOX.get();
    match field {
        0 => s.cheek(),
        1 => f32::from(s.free),
        2 => f32::from(s.seen),
        3 => f32::from(s.trial),
        4 => s.stand.angle,
        5 => s.stand.glass,
        6 => s.stand.strikes as f32,
        7 => s.stand.impulse,
        8 => s.eye,
        9 | 10 => optics::hand(field - 9, s.eye),
        11 => f32::from(optics::visible(s.eye)),
        12 => optics::projected(33., 6., s.eye),
        13 => optics::projected(52., 2., s.eye),
        _ => 0.,
    }
}
