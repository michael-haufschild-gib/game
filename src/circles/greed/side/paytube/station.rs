use super::fittings::{CRADLE, FELTS, LAMP_BAYS, PALM, items, prop};
use super::office::Office;
use super::race::{FEED, RETURN, RETURN_SPAN};
use super::{HAND, OFFICE};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};
pub(crate) fn attach(scene: usize, stage: Box<dyn Station>) -> Box<dyn Station> {
    if items(scene).is_empty() {
        stage
    } else {
        beside(stage, Bench { scene, held: None })
    }
}
struct Bench {
    scene: usize,
    held: Option<(u16, Point)>,
}
impl Bench {
    fn key(&self, i: u32) -> Option<u16> {
        items(self.scene).get(i as usize).copied()
    }
    fn put(&self, r: &mut Office, k: u16, at: Point) {
        match k {
            2700 | 2701 => self.pay(r, k, at),
            2703 => {
                if let Some(i) = FELTS.iter().position(|p| p.distance(at) < 13.) {
                    r.pad = i as u8;
                }
            }
            2709 => r.lamp(at),
            2710 if at.distance(LAMP_BAYS[usize::from(r.lamp_bay)]) < 16. => r.hood = true,
            2712 if r.ending == 2 => {
                r.downstream = ((at.x - 725.) / 29.).clamp(0., 1.);
                if r.downstream > 0.8 {
                    r.lit = true;
                }
            }
            2714 if at.distance(Point::new(725., 387.)) < 13. && r.landing && r.ending == 1 => {
                r.lit = true;
            }
            _ => {}
        }
    }
    fn pay(&self, r: &mut Office, k: u16, at: Point) {
        let i = usize::from(k - 2700);
        if self.scene == 25 && at.distance(FEED) < 17. && !r.occupied() {
            r.rounds[i].send();
            return;
        }
        if self.scene != 26 {
            return;
        }
        if at.distance(CRADLE) < 16. && !r.occupied() {
            r.rounds[i].state = RETURN;
            r.rounds[i].s = RETURN_SPAN;
            return;
        }
        if i == 0 && at.distance(PALM) < 18. {
            r.offer(1);
        }
    }
}
impl Fittings for Bench {
    fn count(&self) -> u32 {
        items(self.scene).len() as u32
    }
    fn prop(&self, i: u32) -> Option<Prop> {
        let k = self.key(i)?;
        let mut p = prop(self.scene, k, OFFICE.get());
        if let Some((kind, at)) = self.held
            && kind == k
        {
            p.at = at;
            p.pose = Pose::Held;
        }
        Some(p)
    }
    fn grab(&mut self, i: u32) {
        let Some(k) = self.key(i) else {
            return;
        };
        let r = OFFICE.get();
        let p = prop(self.scene, k, r);
        if !p.interactive || !matches!(p.handle, Some(Handle::Loose | Handle::Rail)) {
            return;
        }
        self.held = Some((k, p.at));
        HAND.set(Some((k, p.at)));
    }
    fn drag(&mut self, at: Point) {
        let Some((k, _)) = HAND.get() else {
            return;
        };
        if !at.valid() || self.held.is_none() {
            return;
        }
        let at = if k == 2712 {
            Point::new(
                at.x.clamp(725., 754.),
                387. - ((at.x - 725.) / 29.).clamp(0., 1.) * 8.,
            )
        } else {
            at
        };
        self.held = Some((k, at));
        HAND.set(Some((k, at)));
    }
    fn release(&mut self) {
        if let Some((k, at)) = self.held.take() {
            let mut r = OFFICE.get();
            self.put(&mut r, k, at);
            OFFICE.set(r);
        }
        HAND.set(None);
    }
    fn cancel(&mut self) {
        if self.held.take().is_some() {
            HAND.set(None);
        }
    }
    fn inspect(&mut self, i: u32) {
        let Some(k) = self.key(i) else {
            return;
        };
        let mut r = OFFICE.get();
        if !prop(self.scene, k, r).interactive {
            return;
        }
        if k == 2708 {
            r.account();
        }
        OFFICE.set(r);
    }
}
