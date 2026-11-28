use super::fittings::{BEARING, CUFF, LINEN, NOOSE, PEGS, WRIST, cast, piece, shift};
use super::{HAND, WORK, public};
use crate::{
    core::props::{Point, Pose, Prop},
    core::rig::nearest,
    core::side_stage::{Fittings, beside},
    core::station::Station,
};
struct Bench {
    cast: &'static [u16],
    held: Option<(u16, Point)>,
}
pub(crate) fn attach(scene: usize, main: Box<dyn Station>) -> Box<dyn Station> {
    let cast = cast(scene);
    if cast.is_empty() {
        return main;
    }
    beside(main, Bench { cast, held: None })
}
impl Fittings for Bench {
    fn count(&self) -> u32 {
        self.cast.len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let &k = self.cast.get(id as usize)?;
        let mut p = piece(k, public());
        if let Some((kind, at)) = self.held
            && kind == k
        {
            p.pose = Pose::Held;
            if k == NOOSE {
                p.at = at;
            }
        }
        Some(p)
    }
    fn grab(&mut self, id: u32) {
        let Some(&k) = self.cast.get(id as usize) else {
            return;
        };
        let p = piece(k, public());
        if matches!(k, LINEN | NOOSE | BEARING) && p.interactive {
            self.held = Some((k, p.at));
            HAND.set(Some((k, p.at.x)));
        }
    }
    fn drag(&mut self, at: Point) {
        if let Some((k, _)) = self.held
            && at.valid()
        {
            self.held = Some((k, at));
            HAND.set(Some((k, at.x)));
        }
    }
    fn release(&mut self) {
        let Some((k, at)) = self.held.take() else {
            return;
        };
        let mut w = WORK.get();
        if k == NOOSE && w.hold == 0 {
            w.snare = nearest(at, &PEGS, 17.).map_or(0, |i| i as u8 + 1);
        }
        shift(&mut w, k, at.x);
        WORK.set(w);
        HAND.set(None);
    }
    fn cancel(&mut self) {
        if self.held.take().is_some() {
            HAND.set(None);
        }
    }
    fn inspect(&mut self, id: u32) {
        let Some(&k) = self.cast.get(id as usize) else {
            return;
        };
        let mut w = WORK.get();
        if k == CUFF && w.registered() {
            w.sight = true;
        }
        if k == WRIST && w.ready() && w.landed == 0 {
            w.landed = w.choice;
        }
        WORK.set(w);
    }
}
