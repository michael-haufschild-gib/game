use super::{
    PUNT,
    hull::{Hull, SEAM},
};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
    physics::traverse::actor_get,
};
struct Bank(usize);
fn pieces(room: usize) -> &'static [u16] {
    match room {
        32 => &[3800],
        33 => &[3801, 3802, 3803, 3804, 3805, 3806, 3807],
        _ => &[],
    }
}
pub(crate) fn attach(room: usize, base: Box<dyn Station>) -> Box<dyn Station> {
    if pieces(room).is_empty() {
        base
    } else {
        beside(base, Bank(room))
    }
}
fn shown(s: &Hull, k: u16) -> bool {
    match k {
        3800 | 3801 => !s.braced,
        3802 => s.route == 0 && !s.seen,
        3803..=3806 => s.braced && s.seen && s.walking >= 0.995 && s.route == 0,
        _ => s.after == 1.,
    }
}
fn hand() -> Point {
    Point::new(actor_get(0) - SEAM + 15. * actor_get(5), actor_get(1) - 40.)
}
fn piece(s: &Hull, k: u16) -> Point {
    s.grip
        .filter(|(held, _)| *held == k)
        .map_or_else(|| s.home(k), |(_, at)| at)
}
fn usable(s: &Hull, k: u16) -> bool {
    shown(s, k) && hand().distance(piece(s, k)) < 67.
}
fn action(k: u16) -> Option<Handle> {
    match k {
        3803 | 3805 => Some(Handle::Loose),
        3804 | 3806 => None,
        _ => Some(Handle::Touch),
    }
}
impl Fittings for Bank {
    fn count(&self) -> u32 {
        pieces(self.0).len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let k = *pieces(self.0).get(id as usize)?;
        Some(PUNT.with_borrow(|s| {
            let true_pos = piece(s, k);
            let at = Point::new(true_pos.x + (33 - self.0) as f32 * 960., true_pos.y);
            let visible = shown(s, k);
            let mut p = Prop::material(k, at, false, visible && action(k).is_some());
            p.visible = visible;
            p.handle = action(k);
            if s.grip.is_some_and(|(kind, _)| kind == k) {
                p.pose = Pose::Held;
            }
            p
        }))
    }
    fn inspect(&mut self, id: u32) {
        let Some(&k) = pieces(self.0).get(id as usize) else {
            return;
        };
        PUNT.with_borrow_mut(|s| {
            if usable(s, k) {
                s.touch(k);
            }
        });
    }
    fn grab(&mut self, id: u32) {
        let Some(&k) = pieces(self.0).get(id as usize) else {
            return;
        };
        if !matches!(k, 3803 | 3805) {
            return;
        }
        PUNT.with_borrow_mut(|s| {
            if usable(s, k) {
                s.grip = Some((k, s.home(k)));
            }
        });
    }
    fn drag(&mut self, at: Point) {
        if !at.valid() || hand().distance(at) > 75. {
            return;
        }
        PUNT.with_borrow_mut(|s| {
            if let Some((_, p)) = &mut s.grip {
                *p = Point::new(at.x.clamp(4., 174.), at.y.clamp(321., 427.));
            }
        });
    }
    fn release(&mut self) {
        PUNT.with_borrow_mut(Hull::place);
    }
    fn cancel(&mut self) {
        PUNT.with_borrow_mut(|s| s.grip = None);
    }
}
