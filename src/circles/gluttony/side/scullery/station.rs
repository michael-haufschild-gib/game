use super::fittings::{DINER, cast, fitting};
use super::{COURSE, PREVIEW, current};
use crate::core::props::{Handle, Point, Pose, Prop};
use crate::core::side_stage::{Fittings, beside};
use crate::core::station::Station;

struct Scullery {
    scene: usize,
    hand: Option<(u16, Point)>,
}
pub(crate) fn attach(scene: usize, base: Box<dyn Station>) -> Box<dyn Station> {
    if cast(scene).is_empty() {
        return base;
    }
    beside(base, Scullery { scene, hand: None })
}
impl Scullery {
    fn kind(&self, id: u32) -> Option<u16> {
        cast(self.scene).get(id as usize).copied()
    }
}
impl Fittings for Scullery {
    fn count(&self) -> u32 {
        cast(self.scene).len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let k = self.kind(id)?;
        let mut p = fitting(k, current(), self.scene);
        if let Some((held, pt)) = self.hand
            && held == k
        {
            p.pose = Pose::Held;
            if p.handle == Some(Handle::Loose) {
                p.at = pt;
            }
        }
        Some(p)
    }
    fn grab(&mut self, id: u32) {
        let Some(k) = self.kind(id) else {
            return;
        };
        let c = COURSE.get();
        let p = fitting(k, c, self.scene);
        if !p.visible || !matches!(p.handle, Some(Handle::Rail | Handle::Loose)) {
            return;
        }
        self.hand = Some((k, p.at));
        PREVIEW.set(Some(c));
    }
    fn drag(&mut self, pt: Point) {
        let Some((k, _)) = self.hand else {
            return;
        };
        if !pt.valid() {
            return;
        }
        let mut c = current();
        match k {
            1801 => c.shoe = ((pt.x - 699.) / 86.).clamp(0., 1.),
            1810 => c.twist = ((pt.x - 31.) / 80.).clamp(0., 1.),
            1812 => c.rack = ((466. - pt.y) / 38.).clamp(0., 1.),
            1813 => c.screen = ((pt.x - 133.) / 66.).clamp(0., if c.cups { 1. } else { 0.34 }),
            _ => {}
        }
        PREVIEW.set(Some(c));
        self.hand = Some((k, pt));
    }
    fn release(&mut self) {
        let Some((k, pt)) = self.hand.take() else {
            return;
        };
        let mut c = current();
        match k {
            1800 => c.upper(pt),
            1804 => c.basket(pt),
            1807 => c.lower(pt),
            1815 if pt.distance(DINER) < 19. && c.cups => c.ending = c.lit(),
            _ => {}
        }
        COURSE.set(c);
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
        let mut c = COURSE.get();
        if !fitting(k, c, self.scene).interactive {
            return;
        }
        match k {
            1811 => c.proof = c.fed && c.matched(),
            1817 => {
                c.place = 8;
                c.speed = 0.;
            }
            _ => return,
        }
        COURSE.set(c);
    }
}
