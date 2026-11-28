mod flight;
mod record;
use super::material::{Material, bit, item, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use flight::{Flight, across, lift, outward};
pub(crate) use record::migrate_flight;

const LEFT: f32 = 344.0;
const RIGHT: f32 = 635.0;
const LOWER: f32 = 370.0;
const UPPER: f32 = 247.0;

#[derive(Clone)]
pub(super) struct Flags {
    vane: Point,
    pass: u8,
    distance: f32,
    flight: Flight,
    collected: bool,
}

impl Default for Flags {
    fn default() -> Self {
        Self {
            vane: xy(454.0, 337.0),
            pass: 0,
            distance: 0.0,
            flight: Flight::still(LOWER),
            collected: false,
        }
    }
}

impl Flags {
    fn landing(&self) -> f32 {
        let mut trial = Flight::still(UPPER);
        trial.carry(RIGHT, LEFT, self.vane);
        trial.y
    }

    fn rag(&self) -> Point {
        match self.pass {
            1 => outward(self.distance, self.flight.y),
            2 => xy(across(self.distance), self.flight.y),
            3 => xy(LEFT, self.flight.y),
            _ => xy(LEFT, LOWER),
        }
    }

    fn advance_return(&mut self, to: f32) {
        self.flight
            .carry(across(self.distance), across(to), self.vane);
        self.distance = to;
        if to == 1. {
            self.distance = 0.;
            self.pass = if (self.flight.y - LOWER).abs() < 14. {
                4
            } else {
                3
            };
        }
    }
}

impl Work<7> for Flags {
    const COUNT: u32 = 5;

    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.collected;
        let mut prop = match id {
            0 => item(
                Material::Vane,
                self.vane,
                lift(self.vane) > 0.6,
                free && self.pass < 4,
            ),
            1 => item(
                Material::Kerchief,
                self.rag(),
                self.pass == 4,
                free && matches!(self.pass, 0 | 3),
            ),
            2 => item(
                Material::Ribbon,
                xy(347.0, 343.0),
                self.pass == 4,
                free && self.pass == 4,
            ),
            3 => item(Material::Ribbon, xy(393.0, 374.0), false, false),
            4 => item(Material::Ribbon, xy(453.0, UPPER), false, false),
            _ => return None,
        };
        if id == 1 && self.pass == 2 {
            prop.angle = -self.flight.slope.atan();
        }
        Some(prop)
    }

    fn handle(&self, id: u32) -> Handle {
        if id == 0 { Handle::Rail } else { Handle::Touch }
    }

    fn move_to(&mut self, id: u32, at: Point) {
        if id == 0 && self.pass < 4 {
            self.vane = xy(at.x.clamp(405.0, 586.0), at.y.clamp(228.0, 360.0));
        }
    }

    fn touch(&mut self, id: u32) {
        if id == 1 {
            self.pass = 1;
            self.distance = 0.0;
        }
        if id == 2 {
            self.collected = true;
        }
    }

    fn advance(&mut self, dt: f32) {
        let to = (self.distance + dt * 0.68).min(1.);
        if self.pass == 2 {
            self.advance_return(to);
        } else if self.pass == 1 {
            self.distance = to;
            if to == 1. {
                self.distance = 0.;
                self.pass = 2;
                self.flight = Flight::still(UPPER);
            }
        }
    }

    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => [0.0, 0.25, 0.50, 0.25, 1.0][usize::from(self.pass)],
            3 => f32::from(self.collected),
            4 => self.landing(),
            5 => LOWER,
            7 => lift(self.vane),
            8 => f32::from(self.pass),
            _ => 0.0,
        }
    }

    fn committed<'a>(&self, before: &'a Self) -> std::borrow::Cow<'a, Self> {
        std::borrow::Cow::Owned(Self {
            vane: before.vane,
            ..self.clone()
        })
    }

    fn save(&self) -> [f32; 7] {
        self.checkpoint()
    }

    fn read(data: [f32; 7]) -> Option<Self> {
        Self::unpack(data)
    }
}
