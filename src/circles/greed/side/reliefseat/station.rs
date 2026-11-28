use super::fixtures::{BRACKET, CLEAT, DESK, STOOL_BAY, STOOL_HOME, STUD_HOOK, cast, fitting};
use super::{OFFICE, PREVIEW, live};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};
struct Rail {
    scene: usize,
    hand: Option<(u16, Point)>,
}
pub(crate) fn attach(scene: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    if cast(scene).is_empty() {
        return main;
    }
    beside(main, Rail { scene, hand: None })
}
fn unit(value: f32) -> f32 {
    value.clamp(0., 1.)
}
impl Rail {
    fn kind(&self, id: u32) -> Option<u16> {
        cast(self.scene).get(id as usize).copied()
    }
}
impl Fittings for Rail {
    fn count(&self) -> u32 {
        cast(self.scene).len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let k = self.kind(id)?;
        let mut p = fitting(k, live());
        if let Some((held, at)) = self.hand
            && held == k
        {
            p.pose = Pose::Held;
            if p.handle == Some(Handle::Loose) {
                p.at = at;
            }
        }
        Some(p)
    }
    fn grab(&mut self, id: u32) {
        let Some(k) = self.kind(id) else {
            return;
        };
        let r = OFFICE.get();
        let p = fitting(k, r);
        if !p.visible || !matches!(p.handle, Some(Handle::Loose | Handle::Rail)) {
            return;
        }
        self.hand = Some((k, p.at));
        PREVIEW.set(Some(r));
    }
    fn drag(&mut self, at: Point) {
        let Some((k, _)) = self.hand else {
            return;
        };
        if !at.valid() {
            return;
        }
        let mut r = live();
        let b = &mut r.bench;
        match k {
            2101 => b.chain = unit((at.y - 305.) / 64.),
            2105 => b.turn = unit((at.x - 847.) / 44.),
            2107 | 2108 => b.pegs[usize::from(k == 2108)] = unit((at.y - b.seat_y() + 36.) / 18.),
            2109 => b.carry((at.x - 856.) / 49.),
            _ => {}
        }
        self.hand = Some((k, at));
        PREVIEW.set(Some(r));
    }
    fn release(&mut self) {
        let Some((k, at)) = self.hand.take() else {
            return;
        };
        let mut r = live();
        let b = &mut r.bench;
        match k {
            2100 if at.distance(DESK) < 20. => b.credit = true,
            2103 => b.rest(at.distance(CLEAT) < 18.),
            2110 if at.distance(BRACKET) < 16. && b.slide < -0.83 => b.stud = true,
            2110 if at.distance(STUD_HOOK) < 15. => b.stud = false,
            2118 if at.distance(STOOL_BAY) < 18. => b.stool = true,
            2118 if at.distance(STOOL_HOME) < 18. => b.stool = false,
            _ => {}
        }
        if r.bench != OFFICE.get().bench {
            r.ferry.missed = false;
        }
        OFFICE.set(r);
        PREVIEW.set(None);
    }
    fn cancel(&mut self) {
        if self.hand.take().is_some() {
            PREVIEW.set(None);
        }
    }
    fn inspect(&mut self, id: u32) {
        let Some(k) = self.kind(id) else {
            return;
        };
        let mut r = OFFICE.get();
        if !fitting(k, r).interactive {
            return;
        }
        match k {
            2102 => r.bench.blank = true,
            2106 => r.bench.tag = r.bench.blank && r.bench.broadside(),
            2112 => r.ferry.stroke(r.bench),
            _ => {}
        }
        OFFICE.set(r);
    }
}
