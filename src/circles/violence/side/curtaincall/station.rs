use super::fittings::{BELT, MATE, STAPLE, TOP, cast, prop};
use super::{BOARDS, DRAW, HAND, HOUSE, LIGHT, live};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};
struct Side {
    scene: usize,
    held: Option<(u16, Point)>,
}
pub(crate) fn attach(scene: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    if cast(scene).is_empty() {
        return main;
    }
    beside(main, Side { scene, held: None })
}
impl Side {
    fn kind(&self, i: u32) -> Option<u16> {
        cast(self.scene).get(i as usize).copied()
    }
    fn lamp_at(&self, point: Point) -> bool {
        let x = crate::physics::traverse::actor_get(0) - self.scene as f32 * 960.;
        let y = crate::physics::traverse::actor_get(1) - point.y;
        LIGHT.get() && (x - point.x).abs() < 43. && (8. ..=82.).contains(&y)
    }
}
impl Fittings for Side {
    fn count(&self) -> u32 {
        cast(self.scene).len() as u32
    }
    fn prop(&self, i: u32) -> Option<Prop> {
        let k = self.kind(i)?;
        let mut p = prop(k, live());
        if let Some((held, at)) = self.held
            && held == k
        {
            p.pose = Pose::Held;
            if p.handle == Some(Handle::Loose) {
                p.at = at;
                p.angle = 0.;
            }
        }
        Some(p)
    }
    fn grab(&mut self, i: u32) {
        let Some(k) = self.kind(i) else {
            return;
        };
        let r = HOUSE.get();
        let p = prop(k, r);
        if !p.visible || !matches!(p.handle, Some(Handle::Loose | Handle::Rail)) {
            return;
        }
        self.held = Some((k, p.at));
        HAND.set(Some(r));
    }
    fn drag(&mut self, at: Point) {
        let Some((k, _)) = self.held else {
            return;
        };
        if !at.valid() {
            return;
        }
        let mut r = live();
        match k {
            2300 => r.reel = ((at.x - 725.) / 65.).clamp(0., 1.),
            2303 => DRAW.set(Some(((at.y - 422.) / 43.).clamp(0., 1.))),
            2305 => r.cargo.ship((at.x - 85.) / 38.),
            2306 => r.cargo.purchase = ((at.x - 82.) / 65.).clamp(0., 1.),
            _ => {}
        }
        self.held = Some((k, at));
        HAND.set(Some(r));
    }
    fn release(&mut self) {
        let Some((k, at)) = self.held.take() else {
            return;
        };
        let mut r = live();
        match k {
            2303 => r.stayed = at.distance(STAPLE) < 18.,
            2307 if at.distance(BELT) < 16. => r.cargo.pin = true,
            2307 if at.distance(Point::new(116., 414.)) < 13. => r.cargo.pin = false,
            2309 if (139. ..=227.).contains(&at.x) && (446. ..=466.).contains(&at.y) => {
                r.cargo.lid = at.x;
                r.tip = 0.;
                r.tip_rate = 0.;
                r.failed = false;
            }
            2309 if at.distance(TOP) < 16. => {
                r.cargo.lid = 0.;
                r.tip = 0.;
                r.tip_rate = 0.;
                r.failed = false;
            }
            2310 if at.distance(MATE) < 18. => r.offer(),
            _ => {}
        }
        DRAW.set(None);
        HAND.set(None);
        HOUSE.set(r);
    }
    fn cancel(&mut self) {
        if self.held.take().is_some() {
            HAND.set(None);
            DRAW.set(None);
        }
    }
    fn inspect(&mut self, i: u32) {
        let Some(k) = self.kind(i) else {
            return;
        };
        let mut r = HOUSE.get();
        if !prop(k, r).interactive {
            return;
        }
        match k {
            2301 => r.look(1, self.lamp_at(prop(k, r).at)),
            2302 => r.look(2, self.lamp_at(prop(k, r).at)),
            2314 => r.witness = BOARDS.get(),
            _ => {}
        }
        HOUSE.set(r);
    }
}
