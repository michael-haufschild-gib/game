use super::stock::{Stock::*, flag, p};
use crate::{
    core::checkpoint::slot,
    core::machine::{Handle, Work},
    core::props::{Point, Prop},
    core::rig::nearest,
};
const WINDOWS: [Point; 3] = [p(414., 346.), p(520., 346.), p(625., 346.)];

#[derive(Clone)]
pub(super) struct Window {
    lamp: f32,
    tested: u8,
    pane: u8,
    open: bool,
}
impl Default for Window {
    fn default() -> Self {
        Self {
            lamp: 310.,
            tested: 0,
            pane: 0,
            open: false,
        }
    }
}
impl Window {
    fn edge(&self) -> f32 {
        self.lamp + (557. - self.lamp) * 1.56
    }
    fn contrast(&self) -> f32 {
        (1. - (self.edge() - 625.).abs() / 29.).clamp(0., 1.)
    }
    fn ready(&self) -> bool {
        self.tested & 4 != 0 && self.tested & 3 != 0 && self.contrast() > 0.69
    }
}
impl Work<4> for Window {
    const COUNT: u32 = 9;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.open;
        Some(match id {
            0 => Blank.at(p(331., 400.), false, free),
            1 => LightBox.at(p(self.lamp, 385.), self.contrast() > 0.69, free),
            2 => Backing.at(p(625., 371.), self.ready(), free && self.ready()),
            3..=5 => Glass.at(WINDOWS[(id - 3) as usize], false, false),
            6..=8 => {
                let n = id - 6;
                let mut proof = Impression.at(p(WINDOWS[n as usize].x, 390.), n == 2, false);
                proof.visible = self.tested & (1 << n) != 0;
                proof
            }
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 => Handle::Loose,
            1 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 1 {
            self.lamp = at.x.clamp(310., 499.);
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 0
            && let Some(n) = nearest(at, &WINDOWS, 35.)
        {
            self.tested |= 1 << n;
            self.pane = n as u8 + 1;
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 2 {
            self.open = true;
        }
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => self.tested.count_ones() as f32 / 3.,
            3 => f32::from(self.open),
            4 => self.edge(),
            5 => 625.,
            7 => self.contrast(),
            8 => f32::from(self.pane),
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 4] {
        [
            self.lamp,
            f32::from(self.tested),
            f32::from(self.pane),
            f32::from(self.open),
        ]
    }
    fn read([lamp, proof, pane, end]: [f32; 4]) -> Option<Self> {
        let out = Self {
            lamp,
            tested: slot(proof, 7)?,
            pane: slot(pane, 3)?,
            open: flag(end)?,
        };
        ((310.0..=499.).contains(&lamp) && (!out.open || out.ready())).then_some(out)
    }
}
