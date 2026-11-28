use super::{AWAY, HAND, HOUSE, Trial, Walks, picture, reprint};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};
const STOP: u16 = 1900;
const LEAD: u16 = 1901;
const SLIP: u16 = 1902;
const LAP: u16 = 1903;
const CUFF: u16 = 1904;
const BRIDGE: u16 = 1905;
const PAPER: u16 = 1906;
const LAP_AT: Point = Point::new(805., 303.);
const CUFF_AT: Point = Point::new(908., 306.);
fn material(kind: u16, s: Walks) -> Prop {
    let upper = s.high.cuff == 0;
    let lower = s.high.cuff != 0 && !s.low.paired;
    let (x, y, lit, able) = match kind {
        STOP => (800. + 62. * s.high.stop, 347., s.high.outcome() == 3, true),
        LEAD => (861. + 61. * s.high.pull, 332., s.high.pull > 0.90, true),
        SLIP => (
            873.,
            288.,
            s.high.outcome() == 3,
            upper && s.high.outcome() == 3,
        ),
        LAP => (LAP_AT.x, LAP_AT.y, s.high.cuff == 1, false),
        CUFF => (CUFF_AT.x, CUFF_AT.y, s.high.cuff == 2, false),
        BRIDGE => (803. + 66. * s.low.bridge, 443., s.low.bridge > 0.68, lower),
        _ => (834. + 88. * s.low.draw, 405., s.low.paired, lower),
    };
    let mut p = Prop::material(kind, Point::new(x, y), lit, able);
    p.handle = Some(match kind {
        SLIP => Handle::Loose,
        LAP | CUFF => Handle::Touch,
        _ => Handle::Rail,
    });
    if kind == SLIP && s.high.cuff != 0 && !AWAY.get() {
        p.at = if s.high.cuff == 1 { LAP_AT } else { CUFF_AT };
    }
    if kind == SLIP && s.high.outcome() != 3 {
        p.visible = false;
    }
    if kind == CUFF && AWAY.get() && s.high.cuff != 0 {
        p.visible = false;
    }
    p
}
fn adjust(w: &mut Walks, k: u16, at: Point) {
    match k {
        STOP => w.high.stop = ((at.x - 800.) / 62.).clamp(0., 1.),
        LEAD => w.high.draw(((at.x - 861.) / 61.).clamp(0., 1.)),
        BRIDGE => w.low.bridge = ((at.x - 803.) / 66.).clamp(0., 1.),
        PAPER => w.low.sweep(((at.x - 834.) / 88.).clamp(0., 1.)),
        _ => {}
    }
}
struct StationEnd(&'static [u16]);
pub(crate) fn attach(scene: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    let kinds: &[u16] = match scene {
        8 => &[STOP, LEAD, SLIP, LAP, CUFF],
        9 => &[BRIDGE, PAPER],
        _ => return main,
    };
    beside(main, StationEnd(kinds))
}
impl Fittings for StationEnd {
    fn count(&self) -> u32 {
        self.0.len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let &k = self.0.get(id as usize)?;
        let mut p = material(k, picture());
        if let Some(h) = HAND.get()
            && h.kind == k
        {
            p.pose = Pose::Held;
            if k == SLIP {
                p.at = h.tip;
            }
        }
        Some(p)
    }
    fn grab(&mut self, id: u32) {
        let Some(&kind) = self.0.get(id as usize) else {
            return;
        };
        let state = HOUSE.get();
        let p = material(kind, state);
        if p.interactive {
            HAND.set(Some(Trial {
                state,
                kind,
                tip: p.at,
            }));
        }
    }
    fn drag(&mut self, at: Point) {
        if let Some(mut h) = HAND.get()
            && at.valid()
            && self.0.contains(&h.kind)
        {
            let before = (h.state.high.recorded, h.state.low.written);
            h.tip = at;
            adjust(&mut h.state, h.kind, at);
            if before != (h.state.high.recorded, h.state.low.written) {
                reprint();
            }
            HAND.set(Some(h));
        }
    }
    fn release(&mut self) {
        let Some(mut h) = HAND.get() else {
            return;
        };
        if !self.0.contains(&h.kind) {
            return;
        }
        if h.kind == SLIP {
            if h.tip.distance(LAP_AT) < 19. {
                h.state.high.cuff = 1;
            } else if h.tip.distance(CUFF_AT) < 19. {
                h.state.high.cuff = 2;
            }
        }
        if h.kind == PAPER && h.state.high.cuff != 0 && h.state.low.two_strokes() {
            h.state.low.paired = true;
        }
        HOUSE.set(h.state);
        HAND.set(None);
        reprint();
    }
    fn cancel(&mut self) {
        if HAND.get().is_some_and(|h| self.0.contains(&h.kind)) {
            HAND.set(None);
            reprint();
        }
    }
    fn inspect(&mut self, _: u32) {}
}
