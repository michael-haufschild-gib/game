use super::stock::{
    BIGHT, CLEAT, DRUM, EYE, FEET, HAUL, LID, NET, SHEAVE, SLING, TOW, TRY, pieces, point, stock,
};
use super::{BAY, HELD, active, below_net, revise};
use crate::core::props::{Handle, Point, Pose, Prop};
use crate::core::side_stage::{Fittings, beside};
use crate::core::station::Station;
struct Dock {
    scene: usize,
    trial: f32,
    hand: Option<(u16, Point)>,
}
pub(crate) fn attach(scene: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    if pieces(scene).is_empty() {
        return main;
    }
    beside(
        main,
        Dock {
            scene,
            hand: None,
            trial: 0.,
        },
    )
}
impl Dock {
    fn kind(&self, id: u32) -> Option<u16> {
        pieces(self.scene).get(id as usize).copied()
    }
}
impl Fittings for Dock {
    fn count(&self) -> u32 {
        pieces(self.scene).len() as u32
    }
    fn tick(&mut self, dt: f32) {
        if !matches!(self.hand, Some((TRY, _))) {
            self.trial = (self.trial - 31. * dt).max(0.);
        }
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let kind = self.kind(id)?;
        let mut p = stock(kind, active(BAY.get()));
        if kind == TRY {
            p.at.y -= self.trial;
        }
        if let Some((held, at)) = self.hand
            && held == kind
        {
            p.at = at;
            p.pose = Pose::Held;
        }
        Some(p)
    }
    fn grab(&mut self, id: u32) {
        let Some(k) = self.kind(id) else { return };
        let Some(p) = self.prop(id) else { return };
        if p.interactive && p.visible && p.handle != Some(Handle::Touch) {
            self.hand = Some((k, p.at));
        }
    }
    fn drag(&mut self, at: Point) {
        let Some((kind, p)) = &mut self.hand else {
            return;
        };
        *p = match *kind {
            TRY => {
                self.trial = (383. - at.y).clamp(0., 27.);
                Point::new(188., 383. - self.trial)
            }
            DRUM => {
                let t = ((at.x - 872.) / 43.).clamp(0., 1.);
                HELD.set(Some(t));
                Point::new(872. + 43. * t, 382.)
            }
            _ => Point::new(at.x.clamp(620., 930.), at.y.clamp(312., 475.)),
        };
    }
    fn release(&mut self) {
        let Some((which, at)) = self.hand.take() else {
            return;
        };
        let mut y = active(BAY.get());
        let meets = |k| at.distance(point(k, y)) < 18.;
        match which {
            LID if meets(FEET) => y.shoe(!below_net()),
            LID if at.distance(Point::new(654., 398.)) < 18. && super::can_unseat(y) => {
                y.cover = false
            }
            SLING if meets(EYE) => y.sling = 1,
            BIGHT if meets(SHEAVE) && y.sling == 1 => y.sling = 2,
            _ => {}
        }
        HELD.set(None);
        BAY.set(y);
        revise();
    }
    fn cancel(&mut self) {
        self.hand = None;
        HELD.set(None);
    }
    fn inspect(&mut self, id: u32) {
        let Some(k) = self.kind(id) else { return };
        let mut y = BAY.get();
        if !stock(k, y).interactive {
            return;
        }
        match k {
            TOW => y.yield_rope(crate::physics::traverse::guide_get(0) - super::ice::ORIGIN),
            NET if y.net() => y.salvage = 1,
            HAUL => y.unload(),
            CLEAT => y.tow = 0,
            _ => {}
        }
        BAY.set(y);
    }
}
