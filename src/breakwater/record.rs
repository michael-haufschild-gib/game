use super::ice::{DECK, Sheets};
use super::yard::{FAR, HOME, Yard};

pub(super) const SIZE: usize = 15;
fn pick(x: f32, limit: u8) -> Option<u8> {
    (0..=limit).find(|n| f32::from(*n) == x)
}

impl Yard {
    pub(super) fn save(self) -> [f32; SIZE] {
        let bend = self.sheets.bend;
        [
            f32::from(self.tow),
            f32::from(self.cover),
            f32::from(self.sling),
            self.tension,
            f32::from(self.salvage),
            f32::from(self.route),
            f32::from(self.glass),
            f32::from(self.sheets.broken),
            self.sledge,
            self.top,
            self.fall,
            self.stand,
            bend[0],
            bend[1],
            bend[2],
        ]
    }
    pub(super) fn restore(input: [f32; SIZE], frontier: u32) -> Option<Self> {
        if frontier < 59 {
            return (input == Self::new().save()).then_some(Self::new());
        }
        let [
            tow,
            cover,
            sling,
            tension,
            salvage,
            route,
            glass,
            broken,
            sledge,
            top,
            fall,
            stand,
            a,
            b,
            c,
        ] = input;
        let (tow, cover, sling) = (pick(tow, 2)?, pick(cover, 1)? == 1, pick(sling, 2)?);
        let (salvage, route) = (pick(salvage, 2)?, pick(route, 2)?);
        let (glass, broken) = (pick(glass, 1)? == 1, pick(broken, 1)? == 1);
        let sheets = Sheets {
            bend: [a, b, c],
            stress: [0.; 3],
            peaks: [729., 814., 884.],
            broken,
        };
        let yard = Self {
            tow,
            cover,
            sling,
            tension,
            salvage,
            route,
            glass,
            sledge,
            top,
            fall,
            stand,
            sheets,
        };
        (yard.valid() && (yard.route == 0 || frontier >= 60)).then_some(yard)
    }
    fn valid(self) -> bool {
        let damage = self.sheets.broken || (self.salvage == 0 && !self.glass);
        let support = match self.route {
            1 => self.cover,
            2 => self.sling == 2 && self.tension > 0.74,
            _ => true,
        };
        let at_dock = self.route == 0 || self.tow == 2 && self.sledge >= FAR - 17.;
        let deflection = self.sheets.bend.iter().all(|v| (0.0..=43.).contains(v));
        let rigging = (0.0..=1.).contains(&self.tension) && (self.sling == 2 || self.tension == 0.);
        damage && support && at_dock && deflection && rigging && self.cart_valid()
    }
    fn cart_valid(self) -> bool {
        (HOME..=FAR).contains(&self.sledge)
            && (HOME..=FAR).contains(&self.stand)
            && (DECK - 9.0..=500.0).contains(&self.top)
            && (0.0..=300.).contains(&self.fall)
    }
}
