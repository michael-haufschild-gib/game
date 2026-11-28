use super::fittings::{
    BLOTTER, DRAWER, FLOUR, GIRL, HAUL, PALM, STEP, STOOL, TALLY, TRAY, WEIGHT, cast, fitting,
};
use super::{OFFICE, PREVIEW, current};
use crate::{
    core::props::{Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};

struct WicketBench {
    scene: usize,
    hand: Option<(u16, Point)>,
}
pub(crate) fn attach(scene: usize, base: Box<dyn Station>) -> Box<dyn Station> {
    if cast(scene).is_empty() {
        return base;
    }
    beside(base, WicketBench { scene, hand: None })
}
impl WicketBench {
    fn kind(&self, id: u32) -> Option<u16> {
        cast(self.scene).get(id as usize).copied()
    }
}
impl Fittings for WicketBench {
    fn count(&self) -> u32 {
        cast(self.scene).len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let kind = self.kind(id)?;
        let mut p = fitting(kind, current(), self.scene);
        if let Some((k, pt)) = self.hand
            && k == kind
        {
            p.pose = Pose::Held;
            if matches!(k, BLOTTER | WEIGHT | TALLY) {
                p.at = pt;
            }
        }
        Some(p)
    }
    fn grab(&mut self, id: u32) {
        let Some(k) = self.kind(id) else {
            return;
        };
        let mut w = OFFICE.get();
        let p = fitting(k, w, self.scene);
        if !p.interactive || matches!(p.handle, Some(crate::core::props::Handle::Touch)) {
            return;
        }
        if matches!(k, WEIGHT | HAUL | STOOL) {
            w.counter.palm = false;
        }
        if k == WEIGHT {
            w.counter.eye = 0;
        }
        self.hand = Some((k, p.at));
        PREVIEW.set(Some(w));
    }
    fn drag(&mut self, pt: Point) {
        let Some((k, _)) = self.hand else {
            return;
        };
        if !pt.valid() {
            return;
        }
        let mut w = current();
        match k {
            STEP => w.desk.step = pt.x.clamp(72., 162.),
            TRAY => w.desk.tilt = ((pt.x - 170.) / 68.).clamp(0., 1.),
            DRAWER => w.desk.axle(pt),
            HAUL => w.counter.haul = ((406. - pt.y) / 62.).clamp(0., 1.),
            STOOL => w.counter.stool = pt.x.clamp(86., 239.),
            _ => {}
        }
        self.hand = Some((k, pt));
        PREVIEW.set(Some(w));
    }
    fn release(&mut self) {
        let Some((k, pt)) = self.hand.take() else {
            return;
        };
        let mut w = current();
        match k {
            BLOTTER => w.desk.put_paper(pt),
            TALLY => w.desk.compare(pt),
            WEIGHT => w.counter.fasten(pt),
            _ => {}
        }
        OFFICE.set(w);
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
        let mut w = OFFICE.get();
        if !fitting(k, w, self.scene).interactive {
            return;
        }
        match k {
            TALLY if self.scene == 50 => w.desk.tally = 2,
            FLOUR => w.desk.read(),
            PALM => w.counter.try_rest(),
            GIRL => w.counter.try_caller(),
            _ => {}
        }
        OFFICE.set(w);
    }
}
