use super::{HAND, SHIFT, Shift, posed};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};
const BYPASS: u16 = 2600;
const WEDGE: u16 = 2601;
const TEST: u16 = 2602;
pub(super) fn set(s: &mut Shift, k: u16, v: f32) {
    if k == BYPASS {
        s.board.bypass = v;
    }
    if k == WEDGE {
        s.board.wedge = v;
    }
}
fn part(k: u16, s: Shift) -> Prop {
    let (x, y, lit, handle) = match k {
        BYPASS => (
            687. + 55. * s.board.bypass,
            391.,
            s.board.bypass > 0.7,
            Handle::Rail,
        ),
        WEDGE => (
            659. + 42. * s.board.wedge,
            363.,
            s.board.wedge > 0.78,
            Handle::Rail,
        ),
        _ => (758., 388., s.board.attempts > 0, Handle::Touch),
    };
    let able = if k == TEST { s.phase == 4 } else { s.phase < 5 };
    let mut p = Prop::material(k, Point::new(x, y), lit, able);
    p.handle = Some(handle);
    p.visible = k != TEST || s.phase == 4;
    if HAND.get().is_some_and(|(n, _)| n == k) {
        p.pose = Pose::Held;
    }
    p
}
struct Gutter;
pub(crate) fn attach(scene: usize, station: Box<dyn Station>) -> Box<dyn Station> {
    if scene == 44 {
        beside(station, Gutter)
    } else {
        station
    }
}
impl Fittings for Gutter {
    fn count(&self) -> u32 {
        3
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        (id < 3).then(|| part(BYPASS + id as u16, posed()))
    }
    fn grab(&mut self, id: u32) {
        let s = SHIFT.get();
        if id > 1 || s.phase >= 5 {
            return;
        }
        let value = if id == 0 {
            s.board.bypass
        } else {
            s.board.wedge
        };
        HAND.set(Some((BYPASS + id as u16, value)));
        super::changed();
    }
    fn drag(&mut self, at: Point) {
        if let Some((k, _)) = HAND.get()
            && at.valid()
        {
            let v = if k == BYPASS {
                (at.x - 687.) / 55.
            } else {
                (at.x - 659.) / 42.
            };
            HAND.set(Some((k, v.clamp(0., 1.))));
            super::changed();
        }
    }
    fn release(&mut self) {
        if let Some((k, v)) = HAND.take() {
            let mut s = SHIFT.get();
            set(&mut s, k, v);
            SHIFT.set(s);
            super::changed();
        }
    }
    fn cancel(&mut self) {
        HAND.set(None);
        super::changed();
    }
    fn inspect(&mut self, id: u32) {
        if id == 2 {
            let mut s = SHIFT.get();
            s.touch();
            SHIFT.set(s);
            super::changed();
        }
    }
}
