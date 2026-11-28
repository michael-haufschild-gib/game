use super::fixtures::{Part, available, handle, object, pieces};
use super::service::{aim, inspect, update};
use super::{LAST, MEAL, PREVIEW, Preview};
use crate::core::props::{Handle, Point, Pose, Prop};
use crate::core::side_stage::{Fittings, beside};
use crate::core::station::Station;

struct Bench {
    site: usize,
    held: Option<(Part, Point)>,
    stopped: Option<(f32, Point)>,
}
pub(crate) fn attach(site: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    if pieces(site).is_empty() {
        return main;
    }
    beside(
        main,
        Bench {
            site,
            held: None,
            stopped: None,
        },
    )
}
impl Bench {
    fn part(&self, id: u32) -> Option<Part> {
        pieces(self.site).get(id as usize).copied()
    }
    fn shaft_stroke(&mut self, p: Part, a: Point) -> Point {
        let mut s = MEAL.get();
        let result = update(&mut s, p, a);
        if matches!(result, 18..=20 | 31) {
            self.stopped = Some((object(p, s).at.x, a));
        } else if let Some((stop, attempt)) = self.stopped
            && (a.x - stop).abs() < 1.5
        {
            // The grip comes to rest against the arrested load. Keep the
            // physical cause until the player really pulls back from the stop.
            return attempt;
        } else {
            self.stopped = None;
        }
        a
    }
}
impl Fittings for Bench {
    fn count(&self) -> u32 {
        pieces(self.site).len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let p = self.part(id)?;
        let mut value = object(p, super::posed());
        if let Some((held, at)) = self.held
            && held == p
        {
            value.pose = Pose::Held;
            if !matches!(p, Part::Shaft | Part::FloodShaft) {
                value.at = at;
            }
        }
        Some(value)
    }
    fn grab(&mut self, id: u32) {
        let Some(p) = self.part(id) else {
            return;
        };
        let obj = object(p, MEAL.get());
        if obj.visible && obj.interactive && handle(p) != Handle::Touch {
            self.held = Some((p, obj.at));
            self.stopped = None;
        }
    }
    fn drag(&mut self, raw: Point) {
        if let Some((p, _)) = self.held {
            let mut a = aim(p, raw, MEAL.get());
            if matches!(p, Part::Shaft | Part::FloodShaft) {
                a = self.shaft_stroke(p, a);
            }
            self.held = Some((p, a));
            if handle(p) == Handle::Rail {
                PREVIEW.set(Some(Preview::movement(p, a)));
            }
        }
    }
    fn release(&mut self) {
        if let Some((p, a)) = self.held.take() {
            let work = PREVIEW.take().unwrap_or_else(|| Preview::movement(p, a));
            let mut s = MEAL.get();
            LAST.set(work.apply(&mut s));
            MEAL.set(s);
        }
    }
    fn cancel(&mut self) {
        if self.held.take().is_some() {
            PREVIEW.set(None);
        }
    }
    fn inspect(&mut self, id: u32) {
        let Some(p) = self.part(id) else {
            return;
        };
        let mut s = MEAL.get();
        if available(p, s) && handle(p) == Handle::Touch {
            LAST.set(inspect(&mut s, p));
            MEAL.set(s);
        }
    }
    fn tick(&mut self, dt: f32) {
        if self.site != 17 {
            return;
        }
        let mut s = MEAL.get();
        let heat = s.heat;
        if let Some((Part::Fire, a)) = self.held {
            s.heat = (a.x - 102.) / 65.;
        }
        s.cook(dt);
        s.heat = heat;
        MEAL.set(s);
    }
}
