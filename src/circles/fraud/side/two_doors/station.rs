use super::fittings::{kinds, prop};
use super::street::{HALVES, HOUSES, Street};
use super::{HAND, STREET};
use crate::core::props::{Handle, Point, Pose, Prop};
use crate::{
    core::side_stage::{Fittings, beside},
    core::station::Station,
};
pub(crate) fn attach(scene: usize, stage: Box<dyn Station>) -> Box<dyn Station> {
    if kinds(scene).is_empty() {
        stage
    } else {
        beside(stage, Counter(scene))
    }
}
struct Counter(usize);
fn release(k: u16, s: &mut Street, p: Point) {
    match k {
        3201 | 3204 => s.knock(usize::from(k == 3204), p),
        3220 | 3221 => s.presence(usize::from(k - 3220), p),
        3222 | 3223 => s.fate((k - 3221) as u8, p),
        3226 => s.fate(3, p),
        _ => {}
    }
}
fn slide(k: u16, s: &mut Street, p: Point) {
    match k {
        3200 | 3203 => {
            let i = usize::from(k == 3203);
            s.fold[i] = ((p.x - HOUSES[i] + 20.) / 40.).clamp(0., 1.);
        }
        3206 => s.support = p.x.clamp(745., 870.),
        3207 => s.peel_to((p.x - 757.) / 79.),
        3208 | 3209 => {
            let i = usize::from(k - 3208);
            s.offset[i] = (p.x - HALVES[i]).clamp(-24., 24.);
        }
        3213 => s.day = ((p.x - 849.) / 8.).round().clamp(1., 7.) as u8,
        _ => {}
    }
}
fn touch(k: u16, s: &mut Street) {
    match k {
        3210 => s.align(),
        3211 | 3212 => s.issue((k - 3210) as u8),
        3214 => s.publish(),
        3215 => {
            s.carried = true;
            s.say(10);
        }
        3216 | 3217 => s.post(usize::from(k - 3216)),
        3219 => {
            s.clipped = true;
            s.say(11);
        }
        3227 => s.pull_tissue(),
        3231 | 3232 => {
            s.outward = 1 - s.outward;
            s.say(12);
        }
        _ => {}
    }
}
impl Fittings for Counter {
    fn count(&self) -> u32 {
        kinds(self.0).len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let k = *kinds(self.0).get(id as usize)?;
        let mut piece = prop(k, STREET.get());
        if let Some((area, key, point, before)) = HAND.get()
            && area == self.0
            && key == k
        {
            piece.handle = prop(k, before).handle;
            piece.visible = true;
            piece.interactive = true;
            if piece.handle == Some(Handle::Loose) {
                piece.at = point;
            }
            if k == 3213 {
                piece.at.x = point.x.clamp(857., 905.);
            }
            piece.pose = Pose::Held;
        }
        Some(piece)
    }
    fn grab(&mut self, id: u32) {
        if let Some(p) = self.prop(id)
            && p.interactive
            && matches!(p.handle, Some(Handle::Loose | Handle::Rail))
            && let Some(k) = kinds(self.0).get(id as usize)
        {
            HAND.set(Some((self.0, *k, p.at, STREET.get())));
        }
    }
    fn drag(&mut self, p: Point) {
        if let Some((room, k, _, prior)) = HAND.get()
            && room == self.0
            && p.valid()
        {
            let mut s = STREET.get();
            slide(k, &mut s, p);
            STREET.set(s);
            HAND.set(Some((room, k, p, prior)));
        }
    }
    fn release(&mut self) {
        if let Some((room, k, at, prior)) = HAND.get()
            && room == self.0
        {
            let mut s = STREET.get();
            release(k, &mut s, at);
            if k == 3207 && prior.peel < 1. && s.peel == 1. {
                s.say(2);
            }
            STREET.set(s);
            HAND.set(None);
        }
    }
    fn cancel(&mut self) {
        if let Some((room, k, _, prior)) = HAND.get()
            && room == self.0
        {
            let mut s = STREET.get();
            match k {
                3200 | 3203 => s.fold = prior.fold,
                3206 => s.support = prior.support,
                3207 => {
                    s.peel = prior.peel;
                    s.buckle = prior.buckle;
                    s.failure = prior.failure;
                }
                3208 | 3209 => s.offset = prior.offset,
                3213 => s.day = prior.day,
                _ => {}
            }
            STREET.set(s);
            HAND.set(None);
        }
    }
    fn inspect(&mut self, id: u32) {
        if let Some(p) = self.prop(id)
            && p.interactive
            && let Some(k) = kinds(self.0).get(id as usize)
        {
            let mut s = STREET.get();
            touch(*k, &mut s);
            STREET.set(s);
        }
    }
}
