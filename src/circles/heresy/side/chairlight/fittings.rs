use super::{
    HAND, LIVE, SEAT,
    optics::{EAST, WEST},
    posed,
    state::Chair,
};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};

struct FittingsAtChair;
pub(crate) fn attach(scene: usize, station: Box<dyn Station>) -> Box<dyn Station> {
    if scene == 38 {
        beside(station, FittingsAtChair)
    } else {
        station
    }
}
fn part(id: u32, c: Chair) -> Option<Prop> {
    let seat = LIVE.get().seat;
    let open = c.phase >= 2 || c.sat >= 0.94;
    let (x, y, active, available) = match id {
        0 => (WEST - 29., 402., c.side == 1, open),
        1 => (EAST + 29., 402., c.side == 2, open),
        2 => (seat - 43., 354., c.views & 1 != 0, open && c.side == 0),
        3 => (540., 432., c.views & 2 != 0, open && c.side != 0),
        4 => (
            seat + 11.,
            368.,
            c.phase >= 2,
            c.phase == 1 && c.views == 3 && c.side == 0,
        ),
        5 => (
            642. + 39. * c.shoe,
            403.,
            c.phase == 4,
            c.phase == 3 && c.sworn && c.side == 0,
        ),
        _ => return None,
    };
    let mut p = Prop::material(3000 + id as u16, Point::new(x, y), active, available);
    p.visible = if id == 5 { c.sworn } else { c.phase > 0 };
    p.handle = Some(if id == 5 { Handle::Rail } else { Handle::Touch });
    if id == 5 && HAND.get().is_some() {
        p.pose = Pose::Held;
    }
    Some(p)
}
impl Fittings for FittingsAtChair {
    fn count(&self) -> u32 {
        6
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        part(id, posed())
    }
    fn grab(&mut self, id: u32) {
        if id == 5 && self.prop(id).is_some_and(|p| p.interactive) {
            HAND.set(Some(SEAT.get().shoe));
        }
    }
    fn drag(&mut self, p: Point) {
        if HAND.get().is_some() && p.valid() {
            let free = (1. - (SEAT.get().load - 1.25) / 4.95).clamp(0.16, 1.);
            HAND.set(Some(((p.x - 642.) / 39.).clamp(0., free)));
        }
    }
    fn release(&mut self) {
        if let Some(v) = HAND.take() {
            let mut s = SEAT.get();
            if v >= 0.82 && s.load < 2.8 {
                s.shoe = 1.;
                s.phase = 4;
            }
            SEAT.set(s);
        }
    }
    fn cancel(&mut self) {
        HAND.set(None);
    }
    fn inspect(&mut self, id: u32) {
        let mut s = SEAT.get();
        let Some(p) = part(id, s).filter(|p| p.interactive) else {
            return;
        };
        let live = LIVE.get();
        if (p.at.x - live.eye.x).abs() > 68. {
            return;
        }
        match id {
            0 | 1 => s.passage(id),
            2 | 3 => s.view(id == 3, live),
            4 => s.phase = 2,
            _ => {}
        }
        SEAT.set(s);
    }
}
