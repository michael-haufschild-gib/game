use super::fittings::{CANE, CAST, DOG, FORK, HEAD, HITCH, pieces, prop, setting};
use super::{CUT, JOINED, PREVIEW, posed};
use crate::core::props::{Point, Pose, Prop};
use crate::core::side_stage::{Fittings, beside};
use crate::core::station::Station;

struct StationEnd {
    site: usize,
    held: Option<u16>,
    loop_at: Option<Point>,
}

pub(crate) fn attach(site: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    if pieces(site).is_empty() {
        return main;
    }
    beside(
        main,
        StationEnd {
            site,
            held: None,
            loop_at: None,
        },
    )
}

impl StationEnd {
    fn kind(&self, id: u32) -> Option<u16> {
        pieces(self.site).get(id as usize).copied()
    }
}

impl Fittings for StationEnd {
    fn count(&self) -> u32 {
        pieces(self.site).len() as u32
    }

    fn prop(&self, id: u32) -> Option<Prop> {
        let kind = self.kind(id)?;
        let mut p = prop(self.site, kind, posed(CUT.get()));
        if self.held == Some(kind) {
            p.pose = Pose::Held;
            if let Some(at) = self.loop_at {
                p.at = at;
            }
        }
        Some(p)
    }

    fn grab(&mut self, id: u32) {
        if let Some(kind @ (HEAD | FORK | HITCH)) = self.kind(id)
            && CUT.get().passenger == 0
        {
            self.held = Some(kind);
            self.loop_at = None;
        }
    }

    fn drag(&mut self, point: Point) {
        match self.held {
            Some(HITCH) => {
                self.loop_at = Some(Point::new(
                    point.x.clamp(209., 270.),
                    point.y.clamp(333., 378.),
                ))
            }
            Some(kind) => PREVIEW.set(Some((kind, setting(kind, point)))),
            None => {}
        }
    }

    fn release(&mut self) {
        if let Some(kind) = self.held.take() {
            let mut cut = posed(CUT.get());
            if kind == HITCH && self.loop_at.take().is_some_and(|p| p.distance(CAST) <= 15.) {
                cut.cast_off();
            }
            CUT.set(cut);
            PREVIEW.set(None);
        }
    }

    fn cancel(&mut self) {
        self.loop_at = None;
        if self.held.take().is_some() {
            PREVIEW.set(None);
        }
    }

    fn inspect(&mut self, id: u32) {
        let mut cut = CUT.get();
        let before = cut.hands;
        match self.kind(id) {
            Some(CANE) => cut.engage(0),
            Some(DOG) => cut.engage(1),
            _ => {}
        }
        JOINED.set(before ^ cut.hands);
        CUT.set(cut);
    }
}
