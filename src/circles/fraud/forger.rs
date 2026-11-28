use super::stock::{Stock::*, flag, p, span};
use crate::{
    core::checkpoint::{slot, unit},
    core::machine::{Handle, Work},
    core::props::{Point, Prop},
    core::rig::nearest,
};
const STANDS: [Point; 3] = [p(463., 358.), p(525., 345.), p(584., 365.)];
const CARDS: [Point; 2] = [p(620., 338.), p(662., 388.)];
#[derive(Clone)]
pub(super) struct Forger {
    mirror: u8,
    preview: Option<Point>,
    cover: f32,
    card: u8,
    turn: f32,
    found: bool,
}
impl Default for Forger {
    fn default() -> Self {
        Self {
            mirror: 1,
            preview: None,
            cover: 361.,
            card: 0,
            turn: 0.65,
            found: false,
        }
    }
}
impl Forger {
    fn stand(&self) -> Point {
        if let Some(point) = self.preview {
            return point;
        }
        self.mirror
            .checked_sub(1)
            .map_or(p(406., 405.), |n| STANDS[usize::from(n)])
    }
    fn outgoing(&self) -> f32 {
        let m = self.stand();
        let incoming = (m.y - 277.).atan2(m.x - 375.);
        2. * (0.19 + self.turn * 0.56) - incoming
    }
    fn ray(&self) -> f32 {
        let m = self.stand();
        let angle = self.outgoing();
        if angle < 0.065 {
            return 888.;
        }
        (m.x + (388. - m.y) / angle.tan()).clamp(300., 888.)
    }
    fn upper(&self) -> f32 {
        312. + (self.cover - 312.) * 1.54
    }
    fn ready(&self) -> bool {
        self.mirror == 2
            && self.card == 2
            && (self.ray() - 662.).abs() < 9.
            && (self.upper() - 575.).abs() < 8.
    }
}
impl Work<5> for Forger {
    const COUNT: u32 = 11;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.found;
        let stand = self.stand();
        let mut mirror = Mirror.at(stand, self.mirror == 2, free);
        mirror.angle = 0.19 + self.turn * 0.56;
        Some(match id {
            0 => mirror,
            1 => Shutter.at(p(self.cover, 342.), false, free),
            2 => Card.at(
                self.card
                    .checked_sub(1)
                    .map_or(p(348., 405.), |n| CARDS[usize::from(n)]),
                self.card == 2,
                free,
            ),
            3 => MirrorArm.at(p(stand.x + 24., 344. + 47. * self.turn), false, free),
            4 => Impression.at(p(665., 369.), self.ready(), free && self.ready()),
            5..=7 => RegisterPin.at(STANDS[(id - 5) as usize], false, false),
            8 | 9 => Backing.at(CARDS[(id - 8) as usize], false, false),
            10 => LightBox.at(p(375., 277.), false, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            2 => Handle::Loose,
            0 | 1 | 3 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 0 {
            self.preview = Some(self.stand());
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.preview = None;
            self.mirror = nearest(at, &STANDS, 27.).map_or(0, |n| n as u8 + 1);
        }
        if id == 2 {
            self.card = nearest(at, &CARDS, 28.).map_or(0, |n| n as u8 + 1);
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.preview = Some(p(at.x.clamp(405., 605.), at.y.clamp(337., 405.)));
        }
        if id == 1 {
            self.cover = at.x.clamp(360., 500.);
        }
        if id == 3 {
            self.turn = span(at.y, 344., 391.);
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 4 {
            self.found = true;
        }
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => (1. - (self.ray() - 662.).abs() / 110.).clamp(0., 1.),
            3 => f32::from(self.found),
            4 => self.ray(),
            5 => self.upper(),
            7 => self.outgoing(),
            8 => f32::from(self.card),
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 5] {
        [
            f32::from(self.mirror),
            self.cover,
            f32::from(self.card),
            self.turn,
            f32::from(self.found),
        ]
    }
    fn read([mirror, cover, card, turn, end]: [f32; 5]) -> Option<Self> {
        let out = Self {
            mirror: slot(mirror, 3)?,
            preview: None,
            cover,
            card: slot(card, 2)?,
            turn,
            found: flag(end)?,
        };
        ((360.0..=500.).contains(&cover) && unit(turn) && (!out.found || out.ready()))
            .then_some(out)
    }
}
