use super::fixtures::{Part, display, handle, rig, sliding_length, spot};
use super::ports::index;
use super::score::Score;
use super::{RESPONSE, SCORE, advance, perform, settings};
use crate::core::props::{Handle, Point, Pose, Prop};
use crate::core::side_stage::{Fittings, beside};
use crate::core::station::Station;

struct PipeBench {
    site: usize,
    held: Option<(Part, Point)>,
}
pub(crate) fn attach(site: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    if index(site).is_none() {
        return main;
    }
    beside(main, PipeBench { site, held: None })
}
impl PipeBench {
    fn part(&self, id: u32) -> Option<Part> {
        rig(self.site, SCORE.get()).get(id as usize).copied()
    }
    fn touch(&self, p: Part, s: Score) {
        use Part::*;
        let (tone, count) = match p {
            Beater => (0, 1),
            AltoKey | OldVoice => (1, 1),
            TenorKey => (2, 1),
            Audition | Performance if s.choice == 1 => (0, 3),
            Audition | Performance => (2, 1),
            _ => return,
        };
        RESPONSE.set(16 + tone);
        perform(self.site, tone, count);
    }
}
impl Fittings for PipeBench {
    fn count(&self) -> u32 {
        rig(self.site, SCORE.get()).len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let p = self.part(id)?;
        let mut v = display(self.site, p, SCORE.get());
        if let Some((which, at)) = self.held
            && p == which
        {
            v.at = at;
            v.pose = Pose::Held;
        }
        Some(v)
    }
    fn grab(&mut self, id: u32) {
        let Some(p) = self.part(id) else { return };
        let v = display(self.site, p, SCORE.get());
        if v.interactive && handle(p) != Handle::Touch {
            self.held = Some((p, v.at));
        }
    }
    fn drag(&mut self, at: Point) {
        let Some((p, held)) = &mut self.held else {
            return;
        };
        if *p == Part::Piston {
            let s = Score {
                length: sliding_length(at),
                ..SCORE.get()
            };
            *held = spot(self.site, *p, s);
        } else {
            *held = Point::new(at.x.clamp(42., 918.), at.y.clamp(145., 475.));
        }
    }
    fn release(&mut self) {
        let Some((p, at)) = self.held.take() else {
            return;
        };
        let mut s = SCORE.get();
        RESPONSE.set(settings::setting(self.site, &mut s, p, at));
        SCORE.set(s);
    }
    fn cancel(&mut self) {
        self.held = None;
    }
    fn inspect(&mut self, id: u32) {
        let Some(p) = self.part(id) else { return };
        let s = SCORE.get();
        if display(self.site, p, s).interactive && handle(p) == Handle::Touch {
            self.touch(p, s);
        }
    }
    fn tick(&mut self, dt: f32) {
        advance(self.site, dt);
    }
}
