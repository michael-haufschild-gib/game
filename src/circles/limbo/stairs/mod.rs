mod cargo;
mod storage;
use crate::core::props::{Kind, Point, Prop};
use crate::core::rig::{Grip, Travel, nearest};
use crate::core::station::Station;
use cargo::{Body, LOOSE, Place};
pub(crate) use storage::SIZE;

const HOMES: [Point; 2] = [Point::new(284.0, 408.0), Point::new(342.0, 410.0)];
const PAWL: Point = Point::new(551.0, 344.0);
const EXIT: Point = Point::new(715.0, 332.0);
const MASSES: [f32; 2] = [2.0, 5.0];

pub(crate) struct Stairs {
    // Zero is the shelf, one through three the hook, four free cloth.
    bags: [u8; 2],
    cargo: [Body; 2],
    line: Travel,
    tackle: Travel,
    latched: bool,
    crossed: bool,
    grip: Grip,
}
impl Default for Stairs {
    fn default() -> Self {
        Self {
            bags: [0; 2],
            cargo: HOMES.map(|p| Body::at(p.x, p.y)),
            line: Travel::default(),
            tackle: Travel::default(),
            latched: false,
            crossed: false,
            grip: Grip::default(),
        }
    }
}

impl Stairs {
    fn steps(&self) -> [Point; 3] {
        let line = self.line.position;
        [
            Point::new(432.0, 330.0 + 55.0 * line),
            Point::new(518.0, 294.0 + 50.0 * line),
            Point::new(638.0, 410.0 - 40.0 * line - 45.0 * self.tackle.position),
        ]
    }

    fn bag_at(&self, id: usize) -> Point {
        let slot = self.bags[id];
        if slot == 0 {
            return HOMES[id];
        }
        if slot == LOOSE {
            return self.cargo[id].at;
        }
        let platform = self.steps()[usize::from(slot - 1)];
        Point::new(platform.x, platform.y - 13.0)
    }

    fn bearing(&self, i: usize) -> u8 {
        if self.grip.at(i as u32).is_some() {
            return 0;
        }
        if self.bags[i] != LOOSE {
            return self.bags[i];
        }
        let other = 1 - i;
        let below = if self.bags[other] == LOOSE {
            self.cargo[other].under()
        } else {
            self.bags[other]
        };
        self.cargo[i].platform(below)
    }
    fn load(&self, slot: u8) -> f32 {
        MASSES
            .iter()
            .enumerate()
            .filter(|(i, _)| self.bearing(*i) == slot)
            .map(|(_, m)| m)
            .sum()
    }
    fn settle_bags(&mut self, dt: f32) {
        let steps = self.steps();
        for i in [0, 1] {
            if self.bags[i] != LOOSE || self.grip.at(i as u32).is_some() {
                continue;
            }
            let other = self.support_for(i);
            self.cargo[i].advance(dt, i, steps, other);
        }
    }

    fn ready(&self) -> bool {
        let [first, _, last] = self.steps();
        self.latched && (first.y - 385.0).abs() < 4.0 && (last.y - 336.0).abs() < 4.0
    }
    fn support_for(&self, i: usize) -> Option<Place> {
        let j = 1 - i;
        let p = self.bag_at(j);
        let supported = self.bags[j] != LOOSE || self.cargo[j].supported();
        (self.grip.at(j as u32).is_none() && supported).then_some(Place {
            x: p.x,
            top: p.y - 18.,
        })
    }
}

impl Station for Stairs {
    fn count(&self) -> u32 {
        7
    }

    fn prop(&self, id: u32) -> Option<Prop> {
        let edit = !self.crossed;
        let item = match id {
            0 | 1 => {
                let index = id as usize;
                let kind = if id == 0 { Kind::DryBag } else { Kind::WetBag };
                Prop::staged(kind, self.bag_at(index), self.bearing(index) != 0, edit)
            }
            2..=4 => Prop::new(Kind::Step, self.steps()[id as usize - 2]),
            5 => Prop::staged(
                Kind::Pawl,
                PAWL,
                self.latched,
                edit && self.line.position >= 0.93,
            ),
            6 => Prop::staged(Kind::Exit, EXIT, self.ready(), edit && self.ready()),
            _ => return None,
        };
        Some(self.grip.show(id, item))
    }

    fn tick(&mut self, dt: f32) {
        self.settle_bags(dt);
        if self.crossed {
            return;
        }
        // The middle pawl holds the main line at its berth; the secondary
        // tackle still draws the third platform when its free bag is loaded.
        if !self.latched {
            self.line
                .tick(dt, (self.load(1) - self.load(2) - self.load(3) * 0.5) / 5.0);
        }
        let moment = if self.latched {
            0.375 * (self.load(2) - self.load(3))
        } else {
            0.0
        };
        self.tackle.tick(dt, moment);
    }

    fn grab(&mut self, id: i32) {
        if (0..=1).contains(&id) {
            self.grip.grab(id, self.prop(id as u32));
        }
    }

    fn drag(&mut self, mut point: Point) {
        for i in [0, 1] {
            if let Some(old) = self.grip.at(i as u32) {
                let probe = Body::at(point.x.clamp(200., 760.), old.y);
                let (height, _) = probe.surface(i, self.steps(), self.support_for(i));
                point.y = point.y.min(height);
            }
        }
        self.grip.move_to(point);
    }

    fn release(&mut self) {
        let Some((id, point)) = self.grip.take() else {
            return;
        };
        let destination = nearest(point, &self.steps(), 31.0).map_or(0, |i| i as u8 + 1);
        let i = id as usize;
        if destination != 0 && self.bags[1 - i] != destination {
            self.bags[i] = destination;
            self.cargo[i] = Body::at(HOMES[i].x, HOMES[i].y);
        } else {
            self.bags[i] = LOOSE;
            self.cargo[i] = Body::release(point, i);
        }
    }

    fn cancel(&mut self) {
        self.grip.take();
    }

    fn inspect(&mut self, id: i32) {
        if !self.grip.idle() {
            return;
        }
        if self.crossed {
            return;
        }
        match id {
            5 if self.line.position >= 0.93 => {
                self.latched = !self.latched;
                if self.latched {
                    self.line = Travel::at(1.0);
                }
            }
            6 if self.ready() => self.crossed = true,
            _ => {}
        }
    }

    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => {
                (self.line.position + self.tackle.position.min(0.75) + f32::from(self.latched))
                    / 2.75
            }
            3 => f32::from(self.crossed),
            4 => self.steps()[2].y,
            5 => 336.0,
            6 | 7 => self.cargo[(field - 6) as usize].softness(),
            _ => 0.0,
        }
    }

    fn saved(&self, field: usize) -> f32 {
        self.record(field)
    }
}
