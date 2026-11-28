use crate::core::machine::{Handle, Work};
use super::material::{Material, bit, item, rail, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const BRANCHES: [Point; 2] = [xy(453.0, 289.0), xy(534.0, 343.0)];
const OUT: Point = xy(655.0, 303.0);
const LISTENER: Point = xy(692.0, 351.0);

#[derive(Clone)]
pub(super) struct Whisper {
    cap: u8,
    swivel: f32,
    silk: bool,
    phase: f32,
    heard: bool,
}

impl Default for Whisper {
    fn default() -> Self {
        Self {
            cap: 0,
            swivel: 0.08,
            silk: false,
            phase: 0.0,
            heard: false,
        }
    }
}

impl Whisper {
    fn aim(&self) -> f32 {
        268.0 + 110.0 * self.swivel
    }
    fn voice(&self) -> f32 {
        let coupling = (1.0 - (self.aim() - LISTENER.y).abs() / 47.0).clamp(0.0, 1.0);
        let conductance = if self.cap == 2 { 0.06 } else { 1.0 };
        conductance * coupling
    }
    fn leak(&self) -> f32 {
        if self.cap == 1 { 0.07 } else { 0.76 }
    }
    fn clarity(&self) -> f32 {
        self.voice() / (self.leak() + 0.18)
    }
    fn ready(&self) -> bool {
        self.silk && self.clarity() > 2.9
    }
}

impl Work<5> for Whisper {
    const COUNT: u32 = 7;

    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.heard;
        let at = match self.cap {
            1 => BRANCHES[0],
            2 => BRANCHES[1],
            _ => xy(332.0, 397.0),
        };
        let prop = match id {
            0 => item(Material::Baffle, at, self.cap > 0, free),
            1 => item(
                Material::Horn,
                xy(OUT.x - 23.0, self.aim()),
                self.voice() > 0.65,
                free,
            ),
            2 => item(
                Material::Ribbon,
                if self.silk {
                    LISTENER
                } else {
                    xy(381.0, 393.0)
                },
                self.silk,
                free,
            ),
            3 => item(Material::Horn, LISTENER, self.ready(), free && self.ready()),
            4 | 5 => item(
                Material::Valve,
                BRANCHES[(id - 4) as usize],
                self.cap == id as u8 - 3,
                false,
            ),
            6 => item(Material::Ribbon, xy(559.0, 294.0), false, false),
            _ => return None,
        };
        Some(prop)
    }

    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 2 => Handle::Loose,
            1 => Handle::Rail,
            _ => Handle::Touch,
        }
    }

    fn lift(&mut self, id: u32) {
        if id == 0 {
            self.cap = 0;
        }
        if id == 2 {
            self.silk = false;
        }
    }

    fn move_to(&mut self, id: u32, at: Point) {
        if id == 1 {
            self.swivel = rail(at.y, 268.0, 378.0);
        }
    }

    fn place(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.cap = nearest(at, &BRANCHES, 29.0).map_or(0, |i| i as u8 + 1);
        }
        if id == 2 {
            self.silk = at.distance(LISTENER) <= 31.0;
        }
    }

    fn touch(&mut self, id: u32) {
        if id == 3 {
            self.heard = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        self.phase = (self.phase + dt * 0.48) % 1.0;
    }

    fn meter(&self, field: u32) -> f32 {
        let beat =
            (self.phase * std::f32::consts::TAU * 3.0).sin().max(0.0) * (1.0 - self.phase).powi(2);
        match field {
            0 => (self.clarity() / 4.0).clamp(0.0, 1.0),
            3 => f32::from(self.heard),
            4 => self.aim(),
            5 => LISTENER.y,
            7 => self.voice() * beat,
            8 => self.leak(),
            _ => 0.0,
        }
    }

    fn save(&self) -> [f32; 5] {
        [
            f32::from(self.cap),
            self.swivel,
            f32::from(self.silk),
            self.phase,
            f32::from(self.heard),
        ]
    }
    fn read([cap, swivel, silk, phase, done]: [f32; 5]) -> Option<Self> {
        let out = Self {
            cap: slot(cap, 2)?,
            swivel,
            silk: bit(silk)?,
            phase,
            heard: bit(done)?,
        };
        (unit(swivel) && unit(phase) && (!out.heard || out.ready())).then_some(out)
    }
}
