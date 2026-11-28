use super::{
    HAND, HOUSE, Trial,
    work::{PEG, Shift},
};
use crate::core::props::{Handle, Point, Pose, Prop};
use crate::core::side_stage::{Fittings, beside};
use crate::core::station::Station;

const WEST: &[u16] = &[3600, 3602, 3603];
const EAST: &[u16] = &[3601, 3603, 3604];
struct Seam(usize);
fn base(scene: usize) -> f32 {
    (scene as f32 - 14.) * 960.
}
pub(super) fn grip(kind: u16, reach: f32) -> Point {
    if kind == 3600 {
        Point::new(-126., 331. + reach * 36.)
    } else {
        Point::new(112., 376. - reach * 31.)
    }
}
pub(super) fn setting(t: Trial) -> f32 {
    (if t.kind == 3600 {
        (t.at.y - 331.) / 36.
    } else {
        (376. - t.at.y) / 31.
    })
    .clamp(-1., 1.)
}
impl Seam {
    fn members(&self) -> &'static [u16] {
        if self.0 == 13 { WEST } else { EAST }
    }
    fn kind(&self, i: u32) -> Option<u16> {
        self.members().get(i as usize).copied()
    }
}
fn part(k: u16, s: Shift, trial: Option<Trial>) -> (Point, bool, Option<Handle>) {
    match k {
        3600 | 3601 => (
            grip(k, trial.map_or(s.cloth.setting, setting)),
            true,
            Some(Handle::Rail),
        ),
        3602 => (
            trial.map_or(PEG, |t| t.at),
            s.stage == 1,
            Some(Handle::Loose),
        ),
        3603 => (s.hand(), matches!(s.stage, 1 | 5), Some(Handle::Touch)),
        _ => (Point::new(84., 386.), s.stage >= 1, Some(Handle::Touch)),
    }
}
impl Fittings for Seam {
    fn count(&self) -> u32 {
        self.members().len() as u32
    }
    fn prop(&self, i: u32) -> Option<Prop> {
        let k = self.kind(i)?;
        let s = HOUSE.get();
        let held = HAND.get().filter(|t| t.kind == k);
        let (at, shown, handle) = part(k, s, held);
        let local = Point::new(at.x - base(self.0), at.y);
        let visible = s.stage > 0 && shown && (0. ..960.).contains(&local.x);
        let mut p = Prop::material(k, local, s.stage == 7, visible);
        p.visible = visible;
        p.handle = handle;
        if held.is_some() {
            p.pose = Pose::Held;
        }
        Some(p)
    }
    fn grab(&mut self, i: u32) {
        let Some(k) = self.kind(i) else {
            return;
        };
        let Some(p) = self.prop(i) else {
            return;
        };
        if p.interactive && k <= 3602 {
            HAND.set(Some(Trial {
                kind: k,
                at: Point::new(p.at.x + base(self.0), p.at.y),
            }));
        }
    }
    fn drag(&mut self, p: Point) {
        if let Some(mut t) = HAND.get()
            && p.valid()
        {
            t.at = Point::new(p.x + base(self.0), p.y);
            HAND.set(Some(t));
        }
    }
    fn release(&mut self) {
        if let Some(t) = HAND.take() {
            let mut s = HOUSE.get();
            if t.kind == 3602 {
                s.offer(t.at);
            } else {
                s.cloth.setting = setting(t);
            }
            HOUSE.set(s);
        }
    }
    fn cancel(&mut self) {
        HAND.take();
    }
    fn inspect(&mut self, i: u32) {
        if self.kind(i) == Some(3603) {
            let mut s = HOUSE.get();
            s.repeat();
            HOUSE.set(s);
        }
    }
}
pub(crate) fn attach(scene: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    if matches!(scene, 13 | 14) {
        beside(main, Seam(scene))
    } else {
        main
    }
}
