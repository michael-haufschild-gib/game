//! The running line on the two working balconies of Lust.
mod fittings;
pub(crate) mod mechanics;
pub(crate) mod returning;
mod station;
use mechanics::Wing;
pub(crate) use station::attach;
use std::cell::Cell;

#[derive(Clone, Copy)]
pub(super) struct Works {
    wing: Wing,
    witnesses: u8,
    branch: u8,
    stroke: f32,
    served: bool,
}
impl Works {
    const fn initial() -> Self {
        Self {
            wing: Wing::open(),
            witnesses: 0,
            branch: 0,
            stroke: 0.,
            served: false,
        }
    }
    fn valid(self, frontier: u32) -> bool {
        self.wing.valid()
            && self.witnesses <= 3
            && self.branch <= 2
            && (frontier >= 10 || self.wing.reef == 0.)
            && (self.branch == 0 || self.witnesses == 3)
            && (frontier >= 11 || self.witnesses == 0)
            && (0.0..=1.).contains(&self.stroke)
            && (self.stroke == 0. || self.branch != 0 && frontier >= 13)
            && (!self.served || self.branch != 0 && frontier >= 13)
    }
}
thread_local! {
    static WORKS:Cell<Works>=const{Cell::new(Works::initial())};
    static PREVIEW:Cell<Option<(u16,f32)>>=const{Cell::new(None)};
    static BOOTS:Cell<[Option<f32>;5]>=const{Cell::new([None;5])};
    static BANK:Cell<f32>=const{Cell::new(0.)};
    static EXPOSED:Cell<bool>=const{Cell::new(false)};
}
fn wing() -> Wing {
    let mut wing = WORKS.get().wing;
    if let Some((fittings::REEF, v)) = PREVIEW.get() {
        wing.reef = v;
    }
    wing
}
pub(crate) fn person(index: usize, x: Option<f32>) {
    let mut loads = BOOTS.get();
    loads[index] = x;
    BOOTS.set(loads);
}
pub(crate) fn air_factor(scene: u32) -> f32 {
    if matches!(scene, 10 | 11) {
        -wing().draft() / 18.
    } else {
        1.
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn windwalk_restore(
    reef: f32,
    knots: u32,
    stroke: f32,
    angle: f32,
    speed: f32,
    frontier: u32,
) -> u32 {
    if knots >= 32 {
        return 0;
    }
    let w = Works {
        wing: Wing { reef, angle, speed },
        witnesses: (knots % 4) as u8,
        branch: ((knots / 4) % 4) as u8,
        stroke,
        served: knots & 16 != 0,
    };
    if !w.valid(frontier) {
        return 0;
    }
    WORKS.set(w);
    PREVIEW.set(None);
    BANK.set(0.);
    BOOTS.set([None; 5]);
    EXPOSED.set(frontier >= 11);
    1
}
#[unsafe(no_mangle)]
pub extern "C" fn windwalk_reset(frontier: u32) {
    windwalk_restore(0., 0, 0., Wing::open().angle, 0., frontier);
}
#[unsafe(no_mangle)]
pub extern "C" fn windwalk_exposed(proven: u32) {
    EXPOSED.set(proven == 1);
}
#[unsafe(no_mangle)]
pub extern "C" fn windwalk_get(field: u32) -> f32 {
    let w = WORKS.get();
    let shown = wing();
    let (x, y) = shown.end();
    match field {
        0 => w.wing.reef,
        1 => w.witnesses.into(),
        2 => w.branch.into(),
        3 => w.stroke,
        4 => w.wing.angle,
        5 => w.wing.speed,
        6 => shown.reef,
        7 => x,
        8 => y,
        9 => shown.draft(),
        10 => preview(fittings::PAIL, 0.),
        11 => preview(fittings::RETURN, w.stroke),
        12 => shown.sheet_tension(),
        13 => (preview(fittings::PAIL, 0.) * 50. - 42.).max(0.),
        14 => f32::from(w.served),
        15 => f32::from(crate::physics::traverse::windfolk::passenger_aboard(
            w.branch,
        )),
        _ => 0.,
    }
}
fn preview(kind: u16, rest: f32) -> f32 {
    PREVIEW.get().filter(|p| p.0 == kind).map_or(rest, |p| p.1)
}
#[unsafe(no_mangle)]
pub extern "C" fn windwalk_step(seconds: f32) {
    if !seconds.is_finite() || seconds <= 0. {
        return;
    }
    let mut w = WORKS.get();
    let rest = w.wing.reef;
    w.wing.reef = wing().reef;
    let mut left = BANK.get() + seconds.min(0.1);
    const DT: f32 = 1. / 120.;
    while left + f32::EPSILON >= DT {
        w.wing.step(DT, BOOTS.get());
        left -= DT;
    }
    BANK.set(left.max(0.));
    w.wing.reef = rest;
    WORKS.set(w);
}
