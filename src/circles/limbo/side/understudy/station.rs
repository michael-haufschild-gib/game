use super::{HAND, SURVEY, cord};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};
const END: u16 = 1700;
const KINDS: [u16; 5] = [END, 1701, 1702, 1703, 1704];
struct MeasuringLine {
    held: bool,
}
pub(crate) fn attach(scene: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    if scene != 3 {
        return main;
    }
    beside(main, MeasuringLine { held: false })
}
fn returned() -> bool {
    let x = crate::physics::traverse::actor_get(0) - 3. * 960.;
    (838. ..=959.).contains(&x) && crate::physics::traverse::actor_get(1) > 475.
}
impl Fittings for MeasuringLine {
    fn count(&self) -> u32 {
        KINDS.len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let &kind = KINDS.get(id as usize)?;
        let s = SURVEY.get();
        let (course, tip) = s.view();
        let (p, active) = match kind {
            END => (tip, s.tied),
            1701 => (cord::NEAR, course == 1),
            1702 => (cord::FAR, course == 2),
            1703 => (cord::HEEL, course == 3),
            _ => (cord::EYE, s.tied),
        };
        let mut prop = Prop::material(kind, p, active, kind == END && !s.earned());
        prop.handle = Some(if kind == END {
            Handle::Loose
        } else {
            Handle::Touch
        });
        if self.held && kind == END {
            prop.pose = Pose::Held;
        }
        Some(prop)
    }
    fn grab(&mut self, id: u32) {
        let s = SURVEY.get();
        if id == 0 && !s.earned() && returned() {
            self.held = true;
            HAND.set(Some((s.course, s.end())));
        }
    }
    fn drag(&mut self, at: Point) {
        if !self.held || !at.valid() || !returned() {
            return;
        }
        if let Some((prior, _)) = HAND.get() {
            let new = cord::contact(at);
            let course = if prior == 0 || new == 3 { new } else { prior };
            HAND.set(Some((course, at)));
        }
    }
    fn release(&mut self) {
        if !self.held {
            return;
        }
        self.held = false;
        let Some((course, p)) = HAND.take() else {
            return;
        };
        if !returned() {
            return;
        }
        let mut s = SURVEY.get();
        let tied = p.distance(cord::EYE) < 12.;
        let placed = cord::contact(p);
        s.course = if tied { course } else { placed };
        s.tied = tied;
        s.entered = true;
        SURVEY.set(s);
    }
    fn cancel(&mut self) {
        if self.held {
            self.held = false;
            HAND.set(None);
        }
    }
    fn inspect(&mut self, _: u32) {}
}
