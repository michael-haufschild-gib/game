use super::fittings::{
    BLOCK, PAIL, PAIL_EYE, REEF, RETURN, SPLICE, STIRRUP, STIRRUP_AT, cast, shape,
};
use super::{PREVIEW, WORKS, wing};
use crate::core::props::{Handle, Point, Pose, Prop};
use crate::core::side_stage::{Fittings, beside};
use crate::core::station::Station;

struct Tail {
    scene: usize,
    hand: Option<(u16, Point)>,
}
pub(crate) fn attach(scene: usize, base: Box<dyn Station>) -> Box<dyn Station> {
    if cast(scene).is_empty() {
        return base;
    }
    beside(base, Tail { scene, hand: None })
}
impl Tail {
    fn kind(&self, id: u32) -> Option<u16> {
        cast(self.scene).get(id as usize).copied()
    }
    fn splice(&self, p: Point) -> u8 {
        if wing().sheet_tension() > 0.065 {
            return 0;
        }
        if p.distance(STIRRUP_AT) < 23. {
            return 1;
        }
        if p.distance(PAIL_EYE) < 23. {
            return 2;
        }
        0
    }
}
impl Fittings for Tail {
    fn count(&self) -> u32 {
        cast(self.scene).len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let k = self.kind(id)?;
        let mut p = shape(k, self.scene);
        if let Some((kind, at)) = self.hand
            && kind == k
        {
            p.pose = Pose::Held;
            if k == SPLICE {
                p.at = at;
            }
        }
        Some(p)
    }
    fn grab(&mut self, id: u32) {
        let Some(k) = self.kind(id) else {
            return;
        };
        let p = shape(k, self.scene);
        if p.interactive && !matches!(p.handle, Some(Handle::Touch)) {
            self.hand = Some((k, p.at));
        }
    }
    fn drag(&mut self, p: Point) {
        let Some((k, _)) = self.hand else {
            return;
        };
        if !p.valid() {
            return;
        }
        self.hand = Some((k, p));
        let value = match k {
            REEF => (p.y - if self.scene == 11 { 282. } else { 288. }) / 61.,
            PAIL => (p.y - 335.) / 50.,
            RETURN => (p.x - 172.) / 75.,
            _ => return,
        };
        PREVIEW.set(Some((k, value.clamp(0., 1.))));
    }
    fn release(&mut self) {
        let Some((k, p)) = self.hand.take() else {
            return;
        };
        let mut w = WORKS.get();
        match k {
            REEF => w.wing.reef = wing().reef,
            SPLICE => w.branch = self.splice(p),
            RETURN => {
                w.stroke = super::preview(k, w.stroke);
                w.served |=
                    w.stroke >= 0.99 && crate::physics::traverse::windfolk::at_landing(w.branch);
            }
            PAIL if super::preview(k, 0.) > 0.8 => w.witnesses |= 1,
            _ => {}
        }
        WORKS.set(w);
        PREVIEW.set(None);
    }
    fn inspect(&mut self, id: u32) {
        let Some(k) = self.kind(id) else {
            return;
        };
        if !shape(k, self.scene).interactive || k == BLOCK {
            return;
        }
        if k == STIRRUP {
            let mut w = WORKS.get();
            w.witnesses |= 2;
            WORKS.set(w);
        }
    }
    fn cancel(&mut self) {
        if self.hand.take().is_some() {
            PREVIEW.set(None);
        }
    }
}
