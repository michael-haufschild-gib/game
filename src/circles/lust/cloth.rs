use super::material::{Material, bit, item, rail, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Kind, Point, Prop};
use crate::core::rig::nearest;

#[derive(Clone)]
pub(super) struct Cloth {
    loads: [u8; 2],
    slope: f32,
    lamp: f32,
    phase: f32,
    sway: [f32; 2],
    pinned: bool,
}

impl Default for Cloth {
    fn default() -> Self {
        Self {
            loads: [0; 2],
            slope: 0.0,
            lamp: 315.0,
            phase: 0.0,
            sway: [39.0, -37.0],
            pinned: false,
        }
    }
}

impl Cloth {
    fn hems(&self) -> [Point; 3] {
        [
            xy(461.0 + self.sway[0], 371.0),
            xy(531.0 + 30.0 * self.slope + self.sway[1], 369.0),
            xy(516.0, 248.0),
        ]
    }

    fn load(&self, cloth: u8) -> f32 {
        self.loads.iter().filter(|n| **n == cloth).count() as f32
    }
    fn lead(&self, index: usize) -> Prop {
        let pocket = self.loads[index];
        let at = pocket.checked_sub(1).map_or_else(
            || xy(294.0 + index as f32 * 56.0, 402.0),
            |slot| {
                let mut peg = self.hems()[usize::from(slot)];
                if self.loads[1 - index] == pocket {
                    peg.x += [-14.0, 14.0][index];
                    peg.y += 7.0;
                }
                peg
            },
        );
        Prop::staged(Kind::Ballast, at, pocket > 0, !self.pinned)
    }
    fn jitter(&self, cloth: u8) -> f32 {
        12.0 / (1.0 + 3.0 * self.load(cloth))
    }
    fn shadow(&self) -> f32 {
        self.lamp + (545.0 - self.lamp) * 1.65
    }
    fn separation(&self) -> f32 {
        let [a, b, _] = self.hems();
        b.x - a.x - self.jitter(1) - self.jitter(2)
    }
    fn ready(&self) -> bool {
        self.separation() > 65.0 && (self.shadow() - 645.0).abs() < 8.0
    }
}

impl Work<8> for Cloth {
    const COUNT: u32 = 9;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.pinned;
        let hems = self.hems();
        let prop = match id {
            0 | 1 => self.lead(id as usize),
            2 => item(
                Material::Gauze,
                xy(568.0, 231.0 + 77.0 * self.slope),
                self.slope > 0.55,
                free,
            ),
            3 => Prop::staged(Kind::Lamp, xy(self.lamp, 382.0), false, free),
            4 => item(
                Material::SheetLine,
                xy(644.0, 320.0),
                self.ready(),
                free && self.ready(),
            ),
            5..=7 => item(Material::Cleat, hems[(id - 5) as usize], false, false),
            8 => item(Material::Gauze, xy(self.shadow(), 321.0), false, false),
            _ => return None,
        };
        Some(prop)
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 1 => Handle::Loose,
            2 | 3 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id < 2 {
            self.loads[id as usize] = 0;
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 2 {
            self.slope = rail(at.y, 231.0, 308.0);
        }
        if id == 3 {
            self.lamp = at.x.clamp(315.0, 489.0);
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id < 2 {
            self.loads[id as usize] = nearest(at, &self.hems(), 26.0).map_or(0, |i| i as u8 + 1);
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 4 {
            self.pinned = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.pinned {
            return;
        }
        self.phase = (self.phase + dt * 0.37) % 1.0;
        let breeze = (self.phase * std::f32::consts::TAU).sin();
        for i in 0..2 {
            let strip = i as u8 + 1;
            let sign = if i == 0 { 1.0 } else { -1.0 };
            let sail = sign * (39.0 + breeze * 7.0) / (1.0 + 3.2 * self.load(strip));
            self.sway[i] += (sail - self.sway[i]) * (dt * 4.0).min(1.0);
        }
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => (self.separation() / 75.0).clamp(0.0, 1.0),
            3 => f32::from(self.pinned),
            4 => self.shadow(),
            5 => 645.0,
            7 => self.separation(),
            8 => self.phase,
            9 => f32::from(self.loads[0]),
            10 => f32::from(self.loads[1]),
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 8] {
        [
            f32::from(self.loads[0]),
            f32::from(self.loads[1]),
            self.slope,
            self.lamp,
            self.phase,
            self.sway[0],
            self.sway[1],
            f32::from(self.pinned),
        ]
    }
    fn read([a, b, slope, lamp, phase, left, right, done]: [f32; 8]) -> Option<Self> {
        let out = Self {
            loads: [slot(a, 3)?, slot(b, 3)?],
            slope,
            lamp,
            phase,
            sway: [left, right],
            pinned: bit(done)?,
        };
        let angles = unit(slope) && unit(phase) && (315.0..=489.0).contains(&lamp);
        let sway = (0.0..=46.1).contains(&left) && (-46.1..=0.0).contains(&right);
        (angles && sway && (!out.pinned || out.ready())).then_some(out)
    }
}
