use super::{
    HAND, RIVER, Trial,
    boat::BASE,
    picture,
    rig::{APERTURE, BOARD, CHAIR, DESK, HAUL, INK, Rig, TOW},
    walk,
};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};
struct Quay(&'static [u16]);
pub(crate) fn attach(scene: usize, p: Box<dyn Station>) -> Box<dyn Station> {
    let parts: &[u16] = match scene {
        30 => &[TOW, INK, CHAIR, APERTURE, DESK],
        31 => &[HAUL, BOARD, APERTURE, DESK],
        _ => return p,
    };
    beside(p, Quay(parts))
}
fn fitting(k: u16, s: Rig, low: bool) -> Prop {
    let free = s.phase > 0 && s.phase < 5;
    let turning = s.phase <= 1 || s.phase == 4;
    let (x, y, active, can) = match k {
        TOW => (667. + 70. * s.warp, 378., false, free),
        HAUL => (19. + 44. * s.warp, 404., false, free),
        INK => (750. + 60. * s.tray, 349., s.cargo > 0, free && s.phase == 1),
        CHAIR => (
            820. + 59. * s.chair,
            320.,
            s.candidate() > 0,
            free && turning,
        ),
        BOARD => (
            43.,
            381. + 52. * s.board,
            s.board_touches(),
            free && !(2..=3).contains(&s.phase),
        ),
        APERTURE if low => (16., 370., false, s.phase > 0),
        APERTURE => (783., 310., false, s.phase > 0),
        DESK if low => (71., 421., walk::can_hear(s), free),
        _ => (872., 359., walk::can_hear(s), free),
    };
    let mut p = Prop::material(k, Point::new(x, y), active, can);
    p.handle = Some(if matches!(k, APERTURE | DESK) {
        Handle::Touch
    } else {
        Handle::Rail
    });
    p.visible = s.phase > 0 || k == APERTURE;
    p
}
impl Quay {
    fn k(&self, id: u32) -> Option<u16> {
        self.0.get(id as usize).copied()
    }
    fn low(&self) -> bool {
        self.0.first() == Some(&HAUL)
    }
}
impl Fittings for Quay {
    fn count(&self) -> u32 {
        self.0.len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let k = self.k(id)?;
        let mut p = fitting(k, picture(), self.low());
        if HAND.get().is_some_and(|h| h.kind == k) {
            p.pose = Pose::Held;
        }
        Some(p)
    }
    fn grab(&mut self, id: u32) {
        let Some(k) = self.k(id) else {
            return;
        };
        let s = RIVER.get();
        let p = fitting(k, s, self.low());
        if p.interactive && p.handle == Some(Handle::Rail) {
            HAND.set(Some(Trial { kind: k, at: p.at }));
        }
    }
    fn drag(&mut self, p: Point) {
        if let Some(mut h) = HAND.get()
            && self.0.contains(&h.kind)
            && p.valid()
        {
            h.at = p;
            HAND.set(Some(h));
        }
    }
    fn release(&mut self) {
        if let Some(h) = HAND.get()
            && self.0.contains(&h.kind)
        {
            let mut s = RIVER.get();
            s.set(h.kind, h.at.x, h.at.y);
            s.land(h.kind);
            RIVER.set(s);
            HAND.set(None);
        }
    }
    fn cancel(&mut self) {
        if HAND.get().is_some_and(|h| self.0.contains(&h.kind)) {
            HAND.set(None);
        }
    }
    fn inspect(&mut self, id: u32) {
        let Some(k) = self.k(id) else {
            return;
        };
        let mut s = RIVER.get();
        if k == DESK && walk::can_hear(s) {
            s.heard = super::sight::audience(s.hull, s.route, s.chair);
            s.phase = 5;
        } else if k == DESK && s.phase > 0 && s.phase < 5 {
            s.views |= 16;
        }
        if k == APERTURE && s.phase > 0 {
            s.inspect(self.low());
        }
        RIVER.set(s);
    }
}
pub(super) fn deck(s: Rig) -> Option<[f32; 5]> {
    (s.phase > 0).then_some([
        BASE + s.hull.x,
        s.hull.deck(s.hull.x),
        super::boat::HALF,
        s.hull.roll,
        f32::from(s.hull.vx.abs() > 2.),
    ])
}
