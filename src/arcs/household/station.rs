use super::benches::bench;
use super::exhibits::{Exhibit, item};
use super::{CASE, LAST, hearing};
use crate::core::props::{Point, Pose, Prop};
use crate::core::side_stage::{Fittings, beside};
use crate::core::station::Station;

struct Holding {
    id: u32,
    point: Point,
    sweep: u32,
}
struct CaseBench {
    site: usize,
    held: Option<Holding>,
}
pub(crate) fn attach(site: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    if bench(site).is_empty() {
        return main;
    }
    beside(main, CaseBench { site, held: None })
}
impl CaseBench {
    fn pieces(&self) -> &'static [Exhibit] {
        if self.site == 63 && CASE.get().marks & (super::file::BINA | super::file::VERA) == 0 {
            return &[];
        }
        bench(self.site)
    }
    fn record(change: impl FnOnce(&mut super::file::Docket) -> u32) {
        let mut file = CASE.get();
        LAST.set(change(&mut file));
        CASE.set(file);
    }
}
impl Fittings for CaseBench {
    fn count(&self) -> u32 {
        self.pieces().len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let e = *self.pieces().get(id as usize)?;
        let mut p = item(self.site, e, CASE.get());
        if let Some(held) = &self.held
            && held.id == id
        {
            p.at = held.point;
            p.pose = Pose::Held;
        }
        Some(p)
    }
    fn grab(&mut self, id: u32) {
        let Some(&e) = self.pieces().get(id as usize) else {
            return;
        };
        let p = item(self.site, e, CASE.get());
        if p.interactive && e.kind.loose() {
            self.held = Some(Holding {
                id,
                point: p.at,
                sweep: 0,
            });
        }
    }
    fn drag(&mut self, p: Point) {
        let Some(held) = &mut self.held else { return };
        held.point = Point::new(p.x.clamp(42., 918.), p.y.clamp(145., 475.));
        if self.site == 4 {
            held.sweep |= hearing::slit(held.point);
        }
    }
    fn release(&mut self) {
        let Some(held) = self.held.take() else { return };
        if let Some(e) = self.pieces().get(held.id as usize) {
            Self::record(|f| hearing::release(f, self.site, e.kind, held.point, held.sweep));
        }
    }
    fn cancel(&mut self) {
        self.held = None;
    }
    fn inspect(&mut self, id: u32) {
        let Some(&e) = self.pieces().get(id as usize) else {
            return;
        };
        if !e.kind.loose() && item(self.site, e, CASE.get()).interactive {
            Self::record(|f| hearing::sign(f, e.kind));
        }
    }
}
