use super::kitchen::{Kitchen, at, scalar};
use crate::core::checkpoint::unit;
use crate::core::props::{Point, Prop};
use crate::core::rig::Grip;

const DRIP: f32 = 452.0;
const CLOTH_Y: f32 = 304.0;
const BOWL_Y: f32 = 403.0;

pub(super) struct Supper {
    seam: f32,
    cloth: f32,
    bowl: f32,
    fill: f32,
    read: bool,
    departure: f32,
}

impl Default for Supper {
    fn default() -> Self {
        Self {
            seam: 0.0,
            cloth: 337.0,
            bowl: 653.0,
            fill: 0.0,
            read: false,
            departure: 0.,
        }
    }
}

impl Supper {
    fn gap(&self, hand: &Grip) -> f32 {
        hand.at(0)
            .map_or(self.seam, |p| ((p.x - DRIP) / 64.0).clamp(0.0, 1.0))
    }

    fn cloth(&self, hand: &Grip) -> f32 {
        at(hand, 1, Point::new(self.cloth, CLOTH_Y))
            .x
            .clamp(320.0, 548.0)
    }

    fn bowl(&self, hand: &Grip) -> f32 {
        at(hand, 2, Point::new(self.bowl, BOWL_Y))
            .x
            .clamp(344.0, 692.0)
    }

    fn feed(&self, hand: &Grip) -> f32 {
        let caught = (1.0 - ((DRIP - self.cloth(hand)) / 62.0).abs()).max(0.0);
        self.gap(hand) * caught
    }

    fn lip(&self, hand: &Grip) -> f32 {
        self.cloth(hand) + 67.0
    }

    fn stream(&self, hand: &Grip) -> f32 {
        // Water leaves the descending gutter with horizontal speed, then falls
        // through the gap to the stone shelf. Harder flow carries it farther.
        self.lip(hand) + (10.0 + 16.0 * self.feed(hand)) * (2.0 * (BOWL_Y - CLOTH_Y) / 180.0).sqrt()
    }
}

impl Kitchen for Supper {
    const PROPS: u32 = 4;
    const HANDLES: u32 = 3;
    const FIELDS: usize = 6;

    fn item(&self, id: u32, g: &Grip) -> Option<Prop> {
        let edit = !self.read;
        let item = match id {
            0 => Prop::material(
                201,
                Point::new(DRIP + 64.0 * self.gap(g), 256.0),
                self.gap(g) > 0.4,
                edit,
            ),
            1 => Prop::material(
                200,
                Point::new(self.cloth(g), CLOTH_Y),
                self.feed(g) > 0.2,
                edit,
            ),
            2 => Prop::material(
                202,
                Point::new(self.bowl(g), BOWL_Y),
                self.fill > 0.66,
                edit,
            ),
            3 => {
                let mut chit = Prop::material(
                    203,
                    Point::new(self.bowl(g), BOWL_Y - 3.0 - self.fill * 39.0),
                    self.fill >= 0.66,
                    edit && self.fill >= 0.66,
                );
                chit.visible = self.fill > 0.12;
                chit
            }
            _ => return None,
        };
        Some(item)
    }

    fn drop_at(&mut self, id: u32, at: Point) {
        match id {
            0 => self.seam = ((at.x - DRIP) / 64.0).clamp(0.0, 1.0),
            1 => self.cloth = at.x.clamp(320.0, 548.0),
            2 => self.bowl = at.x.clamp(344.0, 692.0),
            _ => {}
        }
    }

    fn touch(&mut self, id: i32) {
        if id == 3 && self.fill >= 0.66 {
            self.read = true;
        }
    }

    fn tick(&mut self, dt: f32, g: &Grip) {
        if self.read {
            self.departure = (self.departure + dt * 0.24).min(1.);
            return;
        }
        let intercepted = (1.0 - ((self.bowl(g) - self.stream(g)) / 25.0).abs()).max(0.0);
        self.fill = (self.fill + dt * self.feed(g) * intercepted * 0.58).min(1.0);
    }

    fn meter(&self, i: u32, g: &Grip) -> f32 {
        match i {
            0 | 1 => self.fill,
            2 => self.gap(g),
            3 => f32::from(self.read),
            4 => self.stream(g),
            5 => DRIP,
            6 => self.feed(g),
            7 => self.lip(g),
            8 => self.departure,
            _ => 0.0,
        }
    }

    fn saved(&self, i: usize) -> f32 {
        scalar(
            &[
                self.seam,
                self.cloth,
                self.bowl,
                self.fill,
                f32::from(self.read),
                self.departure,
            ],
            i,
        )
    }

    fn restore(data: &[f32]) -> Option<Self> {
        let &[seam, cloth, bowl, fill, done] = data.get(..5)? else {
            return None;
        };
        let departure = match data.len() { 5 => done, 6 => data[5], _ => return None };
        if !unit(departure) || (done == 0. && departure != 0.) { return None; }
        if !unit(seam) || !unit(fill) || !crate::core::checkpoint::bit(done) || (done == 1.0 && fill < 0.66) {
            return None;
        }
        if !(320.0..=548.0).contains(&cloth) || !(344.0..=692.0).contains(&bowl) {
            return None;
        }
        Some(Self {
            seam,
            cloth,
            bowl,
            fill,
            read: done == 1.0,
            departure,
        })
    }
}
