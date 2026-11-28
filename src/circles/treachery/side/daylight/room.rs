use super::{STATE, fittings as f, seen_at, update};
use crate::{
    core::props::{Point, Pose, Prop},
    core::station::Station,
};
pub(crate) fn attach(id: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    if matches!(id, 61 | 62) {
        Box::new(Service {
            site: id as u32,
            main,
            held: None,
        })
    } else {
        main
    }
}
struct Service {
    site: u32,
    main: Box<dyn Station>,
    held: Option<u32>,
}
impl Service {
    fn key(&self, id: i32) -> Option<u32> {
        u32::try_from(id).ok()?.checked_sub(self.main.count())
    }
    fn inside(&self) -> bool {
        super::current_side() == self.site
    }
    fn local(&self, id: u32) -> Option<Prop> {
        f::projected(self.site, id, self.held, &*self.main)
    }
    fn allowed(&self, id: u32) -> bool {
        self.local(id).is_some_and(|p| p.interactive)
    }
    fn seated(&self) -> bool {
        self.main.prop(4).is_some_and(|p| p.pose == Pose::Active)
    }
    fn seat_proof(&mut self, seat: bool) {
        let p = if seat {
            Point::new(541., 332.)
        } else {
            Point::new(296., 389.)
        };
        self.main.drag(p);
        self.main.release();
    }
    fn let_go(&mut self) {
        let s = STATE.get();
        let Some(hand) = s.hand else { return };
        let hook = super::paper::HOOK;
        if hand.distance(hook) < 7. && hand.x < hook.x + 2.5 && hand.y < hook.y + 4. {
            let bears = s.paper.bears();
            self.seat_proof(bears);
            update(|p| p.visits |= if bears { 2 } else { 1 });
        } else {
            self.seat_proof(false);
        }
        update(|p| p.hand = None);
    }
}
pub(super) fn capture(main: &dyn Station, dt: f32) {
    let beam = main.meter(2);
    let seated = main.prop(4).is_some_and(|p| p.pose == Pose::Active);
    update(|p| {
        p.cold = main.meter(8) > 0.;
        p.seated = seated;
        p.absorbed = if p.cold {
            0.
        } else {
            (beam - main.meter(10)).max(0.)
        };
        p.kitchen = main.meter(4);
        p.drop = main.meter(1);
        if !p.cold {
            p.paper.tick(dt, p.absorbed);
            p.morning = (p.morning + dt * p.kitchen.max(p.hand_light) / 7.8).fract();
        }
    });
}
impl Station for Service {
    fn count(&self) -> u32 {
        self.main.count() + f::COUNT
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        if let Some(key) = id.checked_sub(self.main.count()) {
            return self.local(key);
        }
        let mut p = self.main.prop(id)?;
        if self.inside() {
            p.interactive = false;
            p.visible = false;
        }
        Some(p)
    }
    fn tick(&mut self, dt: f32) {
        let live = self.site == 61 && self.main.meter(8) == 0.;
        self.main.tick(dt);
        if self.site != 61{return;}
        if live && self.main.meter(8) > 0. {
                // A melting keeper drops its own latch even if Mara has yet
                // to let go. An input cancellation can no longer lift it.
                self.main.release();
                self.held = None;
                update(|p| {
                    p.hand = None;
                    p.before_comb = None;
                });
        }
        capture(&*self.main, dt);
    }
    fn grab(&mut self, id: i32) {
        let Some(k) = self.key(id) else {
            if !self.inside() {
                self.main.grab(id);
            }
            return;
        };
        if self.held.is_some() || !self.allowed(k) {
            return;
        }
        match k {
            f::RETURN => {
                self.main.grab(0);
                update(|s| s.before_comb = Some(s.comb));
                self.held = Some(k);
            }
            f::CORNER => {
                let at = self.local(k).map(|p| p.at);
                self.main.grab(1);
                update(|s| s.hand = at);
                self.held = Some(k);
            }
            _ => {}
        }
    }
    fn drag(&mut self, at: Point) {
        match self.held {
            Some(f::RETURN) => {
                self.main.drag(f::cart(at.x, self.seated()));
                // The over-centre cam picks up on the outward stroke and
                // drops back on the next turn of the returning cord.
                update(|s|s.comb=at.x>=390. || s.comb && at.x>382.);
            }
            Some(f::CORNER) => update(|p| p.hand = Some(at)),
            None if !self.inside() => self.main.drag(at),
            _ => {}
        }
    }
    fn release(&mut self) {
        match self.held.take() {
            Some(f::CORNER) => self.let_go(),
            Some(f::RETURN) => {
                self.main.release();
                update(|s| s.before_comb = None);
            }
            None => self.main.release(),
            _ => {}
        }
    }
    fn cancel(&mut self) {
        match self.held.take() {
            Some(f::CORNER) => update(|s| s.hand = None),
            Some(f::RETURN) => update(|s| {
                if let Some(previous) = s.before_comb.take() {
                    s.comb = previous;
                }
            }),
            _ => {}
        }
        self.main.cancel();
    }
    fn inspect(&mut self, id: i32) {
        let Some(k) = self.key(id) else {
            if !self.inside() {
                self.main.inspect(id);
            }
            return;
        };
        if !self.allowed(k) || self.held.is_some() {
            return;
        }
        if k <= f::EAST && seen_at(self.site, f::door(self.site, k)) {
            let to = if self.inside() { 0 } else { self.site as u8 };
            update(|s| s.side = to);
        }
    }
    fn meter(&self, field: u32) -> f32 {
        self.main.meter(field)
    }
    fn saved(&self, field: usize) -> f32 {
        self.main.saved(field)
    }
}
