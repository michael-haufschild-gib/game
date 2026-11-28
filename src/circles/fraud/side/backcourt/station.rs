use super::{BENCH, HELD, LIFTED, fittings, live};
use crate::{
    core::props::{Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};
struct Court {
    scene: usize,
    grip: Option<(u16, Point)>,
}
pub(crate) fn attach(scene: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    if fittings::stock(scene).is_empty() {
        return main;
    }
    beside(main, Court { scene, grip: None })
}
impl Court {
    fn key(&self, id: u32) -> Option<u16> {
        fittings::stock(self.scene).get(id as usize).copied()
    }
}
impl Fittings for Court {
    fn count(&self) -> u32 {
        fittings::stock(self.scene).len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let k = self.key(id)?;
        let mut p = fittings::prop(k, live());
        if let Some((held, at)) = self.grip
            && held == k
        {
            p.pose = Pose::Held;
            if matches!(k, 2400 | 2403 | 2408) {
                p.at = at;
            }
        }
        Some(p)
    }
    fn grab(&mut self, id: u32) {
        let Some(k) = self.key(id) else { return };
        let p = fittings::prop(k, BENCH.get());
        if p.visible && p.interactive && matches!(k, 2400 | 2403 | 2406..=2408) {
            self.grip = Some((k, p.at));
            HELD.set(Some(BENCH.get()));
            LIFTED.set(k == 2403);
        }
    }
    fn drag(&mut self, at: Point) {
        let Some((k, _)) = self.grip else { return };
        let mut s = live();
        match k {
            2406 => s.heel = ((at.y - 357.) / 29.).clamp(0., 1.),
            2407 => {
                let old = s.paper.edge;
                s.paper.pull((at.x - 228.) / 48., s.heel);
                if s.paper.edge != old {
                    super::print::changed();
                }
            }
            _ => {}
        }
        self.grip = Some((k, at));
        HELD.set(Some(s));
    }
    fn release(&mut self) {
        if let Some((k, at)) = self.grip.take() {
            let mut s = live();
            fittings::lay(&mut s, k, at);
            if k == 2403 && s.sponge == 1 {
                super::print::changed();
            }
            BENCH.set(s);
            HELD.set(None);
            LIFTED.set(false);
        }
    }
    fn cancel(&mut self) {
        if let Some((k, _)) = self.grip.take() {
            HELD.set(None);
            LIFTED.set(false);
            if k == 2407 {
                super::print::changed();
            }
        }
    }
    fn inspect(&mut self, id: u32) {
        let Some(k) = self.key(id) else { return };
        let mut s = BENCH.get();
        if !fittings::prop(k, s).interactive {
            return;
        }
        match k {
            2411 => s.destination = s.placed,
            2412 => s.compared = true,
            2413 => {
                s.answered = true;
                if s.compared {
                    super::clip::return_to_owner();
                }
            }
            _ => {}
        }
        BENCH.set(s);
    }
}
