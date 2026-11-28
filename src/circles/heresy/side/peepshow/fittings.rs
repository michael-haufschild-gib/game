use super::{BOX, HAND, OLD, REST, SECOND};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};
const NAIL: Point = Point::new(932., 373.);
const RIM: Point = Point::new(808., 388.);
struct PromptBox;
pub(crate) fn attach(scene: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    if scene == 40 {
        beside(main, PromptBox)
    } else {
        main
    }
}
impl Fittings for PromptBox {
    fn count(&self) -> u32 {
        5
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let s = BOX.get();
        let held = HAND.get().filter(|(k, _)| *k == id);
        let point = match id {
            0 => Point::new(s.cheek() + REST, 391.),
            1 => held.map_or(if s.free { NAIL } else { RIM }, |(_, p)| p),
            2 => RIM,
            3 => NAIL,
            4 => Point::new(838., 422.),
            _ => return None,
        };
        let active = id == 1 && s.free;
        let edit = id < 2 && !(1..4).contains(&s.trial);
        let mut p = Prop::material(2000 + id as u16, point, active, edit);
        p.handle = Some(match id {
            0 => Handle::Rail,
            1 => Handle::Loose,
            _ => Handle::Touch,
        });
        if held.is_some() {
            p.pose = Pose::Held;
        }
        Some(p)
    }
    fn grab(&mut self, id: u32) {
        if let Some(p) = self.prop(id)
            && p.interactive
        {
            HAND.set(Some((id, p.at)));
        }
    }
    fn drag(&mut self, point: Point) {
        if let Some((id, _)) = HAND.get()
            && point.valid()
        {
            HAND.set(Some((id, point)));
        }
    }
    fn release(&mut self) {
        let Some((id, at)) = HAND.take() else {
            return;
        };
        let mut s = BOX.get();
        if id == 0 {
            s.rest = (at.x - REST).clamp(OLD, SECOND);
        } else if at.distance(NAIL) < 20. {
            s.free = true;
        } else if at.distance(RIM) < 20. {
            s.free = false;
        }
        BOX.set(s);
    }
    fn cancel(&mut self) {
        HAND.set(None);
    }
    fn inspect(&mut self, _: u32) {}
}
