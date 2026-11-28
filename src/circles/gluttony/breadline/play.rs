use super::*;

impl Kitchen for Breadline {
    const PROPS: u32 = 14;
    const HANDLES: u32 = 6;
    const FIELDS: usize = 17 + race::FIELDS;

    fn item(&self, id: u32, g: &Grip) -> Option<Prop> {
        let edit = !self.read;
        let filling = self.stamped && self.delivery.filled < 1.;
        let (kind, at, active, usable) = match id {
            0 | 1 => (
                204,
                self.basket(id as usize, g),
                self.baskets[id as usize] > 0,
                edit && !(id == 1 && filling),
            ),
            2..=4 => (
                203 + id as u16,
                self.sack(id as usize - 2, g),
                self.sacks[id as usize - 2] > 0,
                edit && !(id == 2 && filling),
            ),
            5 => (
                208,
                Point::new(620.0, 392.0 - 67.0 * self.bypass(g)),
                self.bypass(g) > 0.5,
                edit,
            ),
            6..=8 => (209, self.knot(id, g), self.stamped && id == 6, edit || self.pocket == id as u8 - 5),
            9 => (
                209,
                Point::new(700.0, 333.0),
                self.stamped,
                self.stamped && edit,
            ),
            10 => (202, SAMPLE, self.sample != 0, edit || self.pocket > 0),
            11 | 12 => (17, PEGS[id as usize - 11], false, false),
            13 => (212, FEEDER, self.running, false),
            _ => return None,
        };
        let mut prop = Prop::material(kind, at, active, usable);
        if (6..=10).contains(&id) { prop.handle = Some(crate::core::props::Handle::Touch); }
        if id == 9 {
            prop.visible = self.stamped;
        }
        Some(prop)
    }

    fn drop_at(&mut self, id: u32, p: Point) {
        match id {
            0 | 1 => {
                let dest = nearest(p, &PEGS, 31.0).map_or(0, |i| i as u8 + 1);
                if dest == 0 || self.baskets[1 - id as usize] != dest {
                    self.baskets[id as usize] = dest;
                }
            }
            2..=4 => self.place_sack(id as usize - 2, p),
            5 => self.bypass = ((392.0 - p.y) / 67.0).clamp(0.0, 1.0),
            _ => {}
        }
    }

    fn touch(&mut self, id: i32) {
        match id {
            7 if self.sacks[1] == 1 && !self.read => self.running = true,
            6 if self.right_mark() && !self.stamped => self.stamped = true,
            6 if self.stamped && self.pocket != 1 => {}
            6..=8 => {
                let kind = (id - 5) as u8;
                if self.pocket == kind { self.pocket = 0; }
                else if self.pocket == 0 && !self.read { self.pocket = kind; }
            }
            9 if self.stamped => self.read = true,
            10 if self.pocket > 0 => {
                self.pinch(self.pocket - 1);
                self.pocket = 0;
            }
            _ => {}
        }
    }

    fn tick(&mut self, dt: f32, hand: &Grip) {
        let gate = self.bypass(hand);
        let feeding = self.running && !self.read && hand.at(3).is_none();
        let trap = self.baskets[0] == 1 && hand.at(0).is_none();
        self.race.tick(dt, gate, feeding, trap, &mut self.captured);
        self.soak(dt);
        if self.stamped { self.delivery.tick(dt); }
        let lift = race::flux(self.race.value(3));
        self.balance.tick(dt, self.load(hand) * (0.60 - 0.26 * lift));
    }

    fn meter(&self, i: u32, hand: &Grip) -> f32 {
        match i {
            0 => (self.captured + f32::from(self.stamped)) * 0.5,
            1 => self.captured,
            2 => self.bypass(hand),
            3 => f32::from(self.read),
            4 => self.balance.position,
            5 => 0.60,
            6 => self.race.discharge(),
            7 => f32::from(self.sample),
            8 => self.sample_y,
            9 => race::flux(self.bypass(hand)),
            10 => self.wet_mark,
            11 => f32::from(self.running && !self.read && hand.at(3).is_none()),
            12 => f32::from(self.stamped),
            13..=40 => self.race.value(i as usize - 13),
            41 => f32::from(self.pocket),
            42 => self.delivery.filled,
            43 => self.delivery.position(),
            _ => 0.0,
        }
    }

    fn saved(&self, i: usize) -> f32 {
        self.record(i)
    }

    fn restore(data: &[f32]) -> Option<Self> {
        Self::from_record(data)
    }
}
