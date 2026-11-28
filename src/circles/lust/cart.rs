use crate::core::machine::{Handle, Work};
use super::material::{Material, bit, item, rail, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::props::{Kind, Point, Prop};

#[derive(Clone)]
pub(super) struct Cart {
    area: f32,
    copper: f32,
    travel: f32,
    mode: u8,
    heel: f32,
    done: bool,
}

impl Default for Cart {
    fn default() -> Self {
        Self {
            area: 1.0,
            copper: 0.13,
            travel: 0.0,
            mode: 0,
            heel: 0.0,
            done: false,
        }
    }
}

impl Cart {
    fn x(&self) -> f32 {
        363.0 + 292.0 * self.travel
    }

    fn moment(&self) -> f32 {
        let bend = (self.travel * 3.3).clamp(0.0, 1.0);
        let wind = (0.28 + 1.61 * bend) * self.area * self.area.sqrt();
        wind - (0.11 + 0.83 * self.copper)
    }
}

impl Work<6> for Cart {
    const COUNT: u32 = 5;

    fn item(&self, id: u32) -> Option<Prop> {
        let x = self.x();
        let stable = self.mode == 0;
        let prop = match id {
            0 => item(
                Material::Sail,
                xy(x + 40.0, 286.0 + 64.0 * self.area),
                self.area < 0.68,
                stable,
            ),
            1 => Prop::staged(
                Kind::Ballast,
                xy(x + 28.0 - 56.0 * self.copper, 394.0),
                self.copper > 0.7,
                stable,
            ),
            2 => item(Material::Cart, xy(x - 24.0, 364.0), self.mode == 1, stable),
            3 => item(
                Material::SheetLine,
                xy(673.0, 365.0),
                self.mode == 3,
                self.mode == 3 && !self.done,
            ),
            4 => item(Material::Cleat, xy(x + 40.0, 322.0), false, false),
            _ => return None,
        };
        Some(prop)
    }

    fn handle(&self, id: u32) -> Handle {
        if id < 2 { Handle::Rail } else { Handle::Touch }
    }

    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            0 => self.area = rail(at.y, 286.0, 350.0).clamp(0.26, 1.0),
            1 => self.copper = rail(self.x() + 28.0 - at.x, 0.0, 56.0),
            _ => {}
        }
    }

    fn touch(&mut self, id: u32) {
        if id == 2 {
            self.mode = 1;
        }
        if id == 3 {
            self.done = true;
        }
    }

    fn advance(&mut self, dt: f32) {
        let target = if self.mode == 1 {
            self.moment().max(-0.12)
        } else {
            0.0
        };
        self.heel += (target - self.heel) * (dt * 6.0).min(1.0);
        if self.mode == 1 {
            let drive = (self.area - 0.32) * 0.93;
            self.travel = (self.travel + drive * dt).clamp(0.0, 1.0);
            if self.heel > 0.36 || drive <= 0.0 {
                self.mode = 2;
            } else if self.travel == 1.0 {
                self.mode = 3;
            }
        } else if self.mode == 2 {
            self.travel = (self.travel - 0.54 * dt).max(0.0);
            if self.travel == 0.0 {
                self.mode = 0;
            }
        }
    }

    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => self.travel,
            3 => f32::from(self.done),
            4 => self.heel,
            5 => 0.36,
            7 => self.area,
            8 => f32::from(self.mode),
            _ => 0.0,
        }
    }

    fn save(&self) -> [f32; 6] {
        [
            self.area,
            self.copper,
            self.travel,
            f32::from(self.mode),
            self.heel,
            f32::from(self.done),
        ]
    }

    fn read([area, copper, travel, mode, heel, done]: [f32; 6]) -> Option<Self> {
        let mode = slot(mode, 3)?;
        let done = bit(done)?;
        let valid = (0.26..=1.0).contains(&area)
            && unit(copper)
            && unit(travel)
            && (-0.2..=2.0).contains(&heel);
        let parked = (mode != 0 || travel == 0.0) && (mode != 3 || travel == 1.0);
        (valid && parked && (!done || mode == 3)).then_some(Self {
            area,
            copper,
            travel,
            mode,
            heel,
            done,
        })
    }
}
