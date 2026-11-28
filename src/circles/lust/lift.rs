use crate::core::machine::{Handle, Work};
use super::luggage::Luggage;
use super::material::{Material, bit, item, rail, xy};
use crate::core::checkpoint::unit;
use crate::core::props::{Point, Prop};

const STAGE: Point = xy(524.0, 347.0);
const COUNTER: Point = xy(587.0, 347.0);

#[derive(Clone)]
pub(super) struct Lift {
    spread: f32,
    position: f32,
    speed: f32,
    cleated: bool,
    loaded: bool,
    scarf: bool,
    luggage:Luggage,
}

impl Default for Lift {
    fn default() -> Self {
        Self {
            spread: 0.26,
            position: 0.0,
            speed: 0.0,
            cleated: false,
            loaded: false,
            scarf: false,
            luggage:Luggage::default(),
        }
    }
}

impl Lift {
    fn y(&self) -> f32 {
        420.0 - 140.0 * self.position
    }
    fn caught(&self) -> bool {
        (self.y() - STAGE.y).abs() < 12.0
    }
    fn ready(&self) -> bool {
        self.loaded
            && !self.cleated
            && (self.position - 0.83).abs() < 0.055
            && self.speed.abs() < 0.10
    }
    fn berth(&self) -> Point {
        xy(COUNTER.x, COUNTER.y + (0.52 - self.position) * -140.0)
    }
}

impl Work<9> for Lift {
    const COUNT: u32 = 7;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.scarf;
        let prop = match id {
            0 => item(
                Material::Sail,
                xy(373.0, 255.0 + self.spread * 80.0),
                self.spread < 0.66,
                free,
            ),
            1 => item(
                Material::Cleat,
                STAGE,
                self.cleated,
                free && (self.caught() || self.cleated),
            ),
            2 => item(
                Material::Chest,
                if self.loaded {
                    self.berth()
                } else {
                    self.luggage.at
                },
                self.loaded,
                free && (!self.loaded || self.cleated),
            ),
            3 => {
                let mut cloth=item(Material::Kerchief, xy(498., 262.), self.ready(), free && self.ready());
                cloth.visible=free;
                cloth
            }
            4 => item(Material::Cart, xy(497.0, self.y()), false, false),
            5 => item(Material::Cleat, self.berth(), false, false),
            6 => item(Material::Cleat, xy(375.0, 301.0), false, false),
            _ => return None,
        };
        Some(prop)
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 => Handle::Rail,
            2 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.spread = rail(at.y, 255.0, 335.0).max(0.16);
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 2 {
            self.loaded = false;
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 2 {
            self.loaded = self.cleated && at.distance(COUNTER) < 31.0;
            if !self.loaded{self.luggage.put(at);}
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 1 {
            self.cleated = !self.cleated;
            self.position = 0.52;
            self.speed = 0.0;
        }
        if id == 3 {
            self.scarf = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if !self.loaded{self.luggage.fall(dt);}
        if self.cleated || self.scarf {
            return;
        }
        let ballast = if self.loaded { 0.60 } else { 0.0 };
        let rest = (0.72 * self.spread - 0.16 + ballast - crate::physics::traverse::bridal_weight()).clamp(0.0, 1.0);
        self.speed += ((rest - self.position) * 9.0 - self.speed * 5.0) * dt;
        self.position = (self.position + self.speed * dt).clamp(0.0, 1.0);
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => self.position,
            3 => f32::from(self.scarf),
            4 => self.y(),
            5 => 303.8,
            7 => self.spread,
            8 => f32::from(self.cleated),
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 9] {
        [
            self.spread,
            self.position,
            self.speed,
            f32::from(self.cleated),
            f32::from(self.loaded),
            f32::from(self.scarf),
            self.luggage.at.x,self.luggage.at.y,self.luggage.speed,
        ]
    }
    fn read([spread, position, speed, cleated, loaded, scarf,x,y,fall]: [f32; 9]) -> Option<Self> {
        let out = Self {
            spread,
            position,
            speed,
            cleated: bit(cleated)?,
            loaded: bit(loaded)?,
            scarf: bit(scarf)?,
            luggage:Luggage::read(x,y,fall)?,
        };
        let valid =
            (0.16..=1.0).contains(&spread) && unit(position) && (-3.0..=3.0).contains(&speed);
        (valid && (!out.cleated || out.caught()) && (!out.scarf || out.ready())).then_some(out)
    }
}
