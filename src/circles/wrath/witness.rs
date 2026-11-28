use super::material::{Fitting::*, flag, span, xy};
use crate::core::checkpoint::unit;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

const GAUGE: Point = xy(605.0, 360.0);

#[derive(Clone)]
pub(super) struct Witness {
    split: f32,
    height: f32,
    lamp: f32,
    tied: bool,
    heel: f32,
    deck: f32,
    read: bool,
    paper_in_hand: bool,
}

impl Default for Witness {
    fn default() -> Self {
        Self {
            split: 0.87,
            height: 0.17,
            lamp: 0.12,
            tied: false,
            heel: 0.74,
            deck: 395.0,
            read: false,
            paper_in_hand: false,
        }
    }
}

impl Witness {
    fn light_y(&self) -> f32 {
        278.0 + 110.0 * self.lamp
    }
    fn margin(&self) -> f32 {
        // Flood depth puts the rubbed mark at the reader's eye line. A
        // listing hull folds the lower corner back into the water.
        (self.deck - 360.0).abs() + self.heel.abs() * 50.0
    }
    fn ready(&self) -> bool {
        self.tied && self.margin() < 6.7 && (self.light_y() - 360.0).abs() < 10.0
    }
}

impl Work<7> for Witness {
    const COUNT: u32 = 10;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        let visible_proof =
            free && !self.paper_in_hand && self.ready() && super::deposition::readable();
        let edge = super::deposition::CLIP;
        let reading = xy(edge.x + 17.0, edge.y + 12.0);
        let mut boat = Ferry.at(xy(558.0, self.deck + 17.0), false, false);
        boat.angle = self.heel * 0.29;
        Some(match id {
            0 => Splitter.at(
                xy(354.0 + 105.0 * self.split, 380.0),
                self.heel.abs() < 0.13,
                free,
            ),
            1 => Sluice.at(xy(472.0, 407.0 - 57.0 * self.height), false, free),
            2 => LampHood.at(xy(378.0, 335.0 + 48.0 * self.lamp), false, free),
            3 => BellCord.at(
                if self.tied { GAUGE } else { xy(318.0, 401.0) },
                self.tied,
                free,
            ),
            4 => {
                let mut towel = Towel.at(reading, visible_proof, visible_proof);
                towel.visible = visible_proof;
                towel
            }
            5 => GaugeBoard.at(GAUGE, false, false),
            6 => boat,
            7 => {
                let mut towel = Towel.at(xy(662.0, 352.0), self.read, false);
                // After filing, the only visible sheet belongs to Ada's moving hands.
                towel.visible = false;
                towel
            }
            8 => super::deposition::item(34),
            9 => GaugeBoard.at(super::deposition::CLIP, false, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0..=2 => Handle::Rail,
            3 | 8 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        self.paper_in_hand = id == 8;
        if id == 3 {
            self.tied = false;
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            0 => self.split = span(at.x, 354.0, 459.0),
            1 => self.height = span(407.0 - at.y, 0.0, 57.0),
            2 => self.lamp = span(at.y, 335.0, 383.0),
            _ => {}
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 8 {
            self.paper_in_hand = false;
            super::deposition::mount(at);
        }
        if id == 3 {
            self.tied = at.distance(GAUGE) < 27.0;
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 4 {
            self.read = true;
            super::deposition::return_to_ada();
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.read {
            return;
        }
        let list = 2.0 * self.split - 1.0;
        self.heel += (list - self.heel) * (dt * 2.8).min(1.0);
        let surface = 408.0 - 73.0 * self.height;
        self.deck += (surface - self.deck) * (dt * 2.4).min(1.0);
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => (1.0 - self.margin() / 50.0).clamp(0.0, 1.0),
            3 => f32::from(self.read),
            4 => self.light_y(),
            5 => 360.0,
            7 => self.heel,
            8 => self.deck,
            9 => f32::from(!self.paper_in_hand && super::deposition::readable()),
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 7] {
        [
            self.split,
            self.height,
            self.lamp,
            f32::from(self.tied),
            self.heel,
            self.deck,
            f32::from(self.read),
        ]
    }
    fn read([split, height, lamp, tied, heel, deck, end]: [f32; 7]) -> Option<Self> {
        let out = Self {
            split,
            height,
            lamp,
            tied: flag(tied)?,
            heel,
            deck,
            read: flag(end)?,
            paper_in_hand: false,
        };
        let stance = (-1.0..=1.0).contains(&heel) && (334.9..=408.1).contains(&deck);
        ([split, height, lamp].into_iter().all(unit) && stance && (!out.read || out.ready()))
            .then_some(out)
    }
}
