mod felt;
mod leaf;
mod record;

use super::stock::{Stock::*, flag, p};
use crate::{
    core::machine::{Handle, Work},
    core::props::{Point, Prop},
};
use leaf::{Leaf, PEG};
pub(crate) use record::migrate;
use std::{borrow::Cow, cell::Cell};

const BATH: f32 = 365.;
thread_local! {
    // A native station run presents its whole bench. The scrolling host
    // supplies the actual viewport before advancing the active bath.
    static SIGHT: Cell<u8> = const { Cell::new(3) };
}

#[unsafe(no_mangle)]
pub extern "C" fn ink_sight(mask: u32) {
    SIGHT.set((mask & 3) as u8);
}

#[derive(Clone)]
pub(super) struct Ink {
    tip: [f32; 2],
    rise: [f32; 2],
    spoiled: [bool; 2],
    leaf: Leaf,
    read: bool,
    seen: u8,
    grip: Option<u32>,
    original_front: Option<f32>,
}
impl Default for Ink {
    fn default() -> Self {
        Self {
            tip: [335.; 2],
            rise: [0.; 2],
            spoiled: [false; 2],
            leaf: Leaf::default(),
            read: false,
            seen: 0,
            grip: None,
            original_front: None,
        }
    }
}
impl Ink {
    fn developed(&self) -> u8 {
        let shown = |n: usize| u8::from(self.rise[n] > 0.72 && !self.spoiled[n]);
        shown(0) | shown(1) << 1
    }
    fn set_tip(&mut self, n: usize, y: f32) {
        self.tip[n] = y.clamp(323., 406.);
        let ruined = self.tip[n] > 389.;
        let fresh = self.tip[n] < 334.;
        if (ruined && !self.spoiled[n]) || (fresh && self.spoiled[n]) {
            self.original_front.get_or_insert(self.rise[n]);
            self.spoiled[n] = ruined;
            self.rise[n] = 0.;
        }
    }
    fn bands(&self) -> [f32; 2] {
        [
            self.tip[0] - 25. - self.rise[0] * 24.,
            self.tip[1] - 25. - self.rise[1] * 2.,
        ]
    }
}
impl Work<16> for Ink {
    const COUNT: u32 = 7;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        Some(match id {
            0 | 1 => {
                let n = id as usize;
                let mut strip = Blotter.at(
                    p(432. + 83. * id as f32, self.tip[n] - 37.),
                    self.rise[n] > 0.72,
                    free,
                );
                strip.angle = if self.spoiled[n] { 0.14 } else { 0.0 };
                strip
            }
            2 => Overlay.at(self.leaf.corner(), self.leaf.pinned, free),
            3 => PressProof.at(p(650., 373.), self.leaf.pinned, free && self.leaf.pinned && self.seen == 3),
            4 => RegisterPin.at(PEG, false, false),
            5 => Trough.at(p(473., BATH), false, false),
            6 => WettingPad.at(self.leaf.pad, self.leaf.fed(), free),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0..=2 => Handle::Rail,
            6 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            0 | 1 => self.set_tip(id as usize, at.y + 37.),
            2 => self.leaf.pull(at),
            6 => self.leaf.pad = at,
            _ => {}
        }
    }
    fn lift(&mut self, id: u32) {
        self.grip = Some(id);
        self.original_front = None;
        if id < 2 { self.seen |= self.developed() & (1 << id); }
    }
    fn place(&mut self, id: u32, at: Point) {
        match id {
            2 => self.leaf.let_go(at),
            6 => self.leaf.pad = felt::landed(at),
            _ => {}
        }
        self.grip = None;
        self.original_front = None;
    }
    fn touch(&mut self, id: u32) {
        if id == 3 {
            self.read = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        self.leaf.tick(dt, self.grip);
        for n in 0..2 {
            if self.tip[n] >= BATH && !self.spoiled[n] {
                let squared = self.rise[n] * self.rise[n] + dt * 0.44;
                self.rise[n] = squared.min(1.).sqrt();
            }
        }
        self.seen |= self.developed() & SIGHT.get();
    }
    fn meter(&self, field: u32) -> f32 {
        let b = self.bands();
        match field {
            0 => self.rise[0].min(self.rise[1]),
            3 => f32::from(self.read),
            4 => b[0],
            5 => b[1],
            7 => self.rise[0],
            8 => self.rise[1],
            9 => f32::from(self.spoiled[0]),
            10 => f32::from(self.spoiled[1]),
            11 => self.leaf.peel,
            12 => self.leaf.tent,
            13 => self.leaf.wet,
            14 => self.leaf.pinned.into(),
            15 => self.leaf.pad_water,
            16 => self.leaf.fed().into(),
            17 => f32::from(self.seen),
            18 => felt::in_water(self.leaf.pad).into(),
            _ => 0.,
        }
    }
    fn committed<'a>(&self, before: &'a Self) -> Cow<'a, Self> {
        let mut out = self.clone();
        match self.grip {
            Some(n @ 0..=1) => {
                let i = n as usize;
                out.rise[i] = self.original_front.unwrap_or(self.rise[i]);
                out.tip[i] = before.tip[i];
                out.spoiled[i] = before.spoiled[i];
            }
            Some(2) => {
                out.leaf.peel = before.leaf.peel;
                out.leaf.tent = before.leaf.tent;
                out.leaf.pinned = before.leaf.pinned;
            }
            Some(6) => out.leaf.pad = before.leaf.pad,
            _ => return Cow::Borrowed(before),
        }
        out.grip = None;
        out.original_front = None;
        Cow::Owned(out)
    }
    fn save(&self) -> [f32; 16] { self.record() }
    fn read(data: [f32; 16]) -> Option<Self> { Self::from_record(data) }
}
