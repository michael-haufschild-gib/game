use super::hardware::{Piece::*, flag, p, span};
use crate::core::checkpoint::unit;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

#[derive(Clone)]
pub(super) struct Ash {
    pitch: f32,
    wash: f32,
    lip: f32,
    roof: f32,
    grit: f32,
    silt: f32,
    turn: bool,
}
impl Default for Ash {
    fn default() -> Self {
        Self {
            pitch: 0.12,
            wash: 0.03,
            lip: 0.15,
            roof: 0.56,
            grit: 0.42,
            silt: 0.0,
            turn: false,
        }
    }
}
impl Ash {
    fn runoff(&self) -> f32 {
        self.pitch * self.wash * (1.0 - self.roof * 0.28)
    }
    fn caught(&self) -> f32 {
        let landing = 497.0 + 121.0 * self.lip + 21.0 * self.pitch;
        (1.0 - (landing - 608.0).abs() / 36.0).clamp(0.0, 1.0)
    }
    fn safe(&self) -> bool {
        self.roof < 0.22 && self.grit < 0.14 && self.caught() > 0.62 && self.runoff() > 0.38
    }
}
impl Work<7> for Ash {
    const COUNT: u32 = 6;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.turn;
        Some(match id {
            0 => Canopy.at(p(403.0, 350.0 + self.pitch * 53.0), false, free),
            1 => Feeder.at(p(332.0 + 72.0 * self.wash, 377.0), false, free),
            2 => Gutter.at(
                p(520.0 + 82.0 * self.lip, 352.0),
                self.caught() > 0.62,
                free,
            ),
            3 => Bearing.at(p(641.0, 367.0), self.safe(), self.safe() && free),
            4 => Sill.at(p(608.0, 394.0), self.silt > 0.2, false),
            5 => Canopy.at(
                p(499.0, 286.0 + 28.0 * self.pitch + 9.0 * self.roof),
                false,
                false,
            ),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        if id < 3 { Handle::Rail } else { Handle::Touch }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            0 => self.pitch = span(at.y, 350.0, 403.0),
            1 => self.wash = span(at.x, 332.0, 404.0),
            2 => self.lip = span(at.x, 520.0, 602.0),
            _ => {}
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 3 {
            self.turn = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.turn {
            return;
        }
        let runoff = self.runoff();
        let trapped = self.caught();
        let swept = (runoff * dt * 0.86).min(self.roof + 0.11 * dt);
        self.roof = (self.roof + 0.11 * dt - swept).clamp(0.0, 1.0);
        let contamination = (1.0 - self.pitch) * 0.07 + runoff * (1.0 - trapped) * 0.26;
        let washed = (runoff * trapped * 0.27 * dt).min(self.grit);
        self.grit = (self.grit + contamination * dt - washed).clamp(0.0, 1.0);
        self.silt = (self.silt + swept * trapped + washed).min(1.0);
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => 1.0 - self.grit,
            3 => f32::from(self.turn),
            4 => self.roof,
            5 => self.grit,
            6 => self.runoff(),
            7 => self.caught(),
            8 => self.silt,
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 7] {
        [
            self.pitch,
            self.wash,
            self.lip,
            self.roof,
            self.grit,
            self.silt,
            f32::from(self.turn),
        ]
    }
    fn read([pitch, wash, lip, roof, grit, silt, end]: [f32; 7]) -> Option<Self> {
        let out = Self {
            pitch,
            wash,
            lip,
            roof,
            grit,
            silt,
            turn: flag(end)?,
        };
        ([pitch, wash, lip, roof, grit, silt].into_iter().all(unit) && (!out.turn || out.safe()))
            .then_some(out)
    }
}
