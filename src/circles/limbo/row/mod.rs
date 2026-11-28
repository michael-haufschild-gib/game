mod restore;
mod scenery;
use crate::core::props::{Point, Prop};
use crate::core::rig::{Grip, Travel, nearest};
use crate::core::station::Station;
use crate::physics::float::Float;

const PIN_X: f32 = 510.0;
const STOOL: Point = Point::new(327.0, 407.0);
const ARMS: [Point; 2] = [Point::new(526.0, 299.0), Point::new(566.0, 318.0)];
const ROLL: Point = Point::new(712.0, 349.0);

pub(crate) struct Row {
    bench: f32,
    arm: u8,
    marked: bool,
    tied: bool,
    feed: f32,
    water: f32,
    float: Float,
    bridge: Travel,
    jam: bool,
    pin_loaded: bool,
    read: bool,
    grip: Grip,
}

impl Default for Row {
    fn default() -> Self {
        Self {
            bench: 302.0,
            arm: 1,
            marked: false,
            tied: false,
            feed: 0.0,
            water: 0.0,
            float: Float::resting(0.0),
            bridge: Travel::at(0.90),
            jam: false,
            pin_loaded: false,
            read: false,
            grip: Grip::default(),
        }
    }
}

impl Row {
    fn head(&self) -> f32 {
        self.grip
            .at(5)
            .map_or(self.feed, |p| ((408.0 - p.y) / 58.0).clamp(0.0, 1.0))
    }

    fn balance(&self, x: f32) -> f32 {
        let occupied = ((x - 530.0) / 50.0).clamp(0.0, 1.0);
        let arm = if self.grip.at(2).is_some() {
            0
        } else {
            self.arm
        };
        let counter = [0.0, 82.0, 42.0][usize::from(arm)];
        (0.5 + (counter - 42.0 * occupied) / 180.0).clamp(0.0, 1.0)
    }

    fn rise(&self) -> f32 {
        if self.tied {
            (462.0 - self.float.y).clamp(0.0, 70.0)
        } else {
            0.0
        }
    }

    fn bench(&self) -> f32 {
        let Some(at) = self.grip.at(0) else {
            return self.bench;
        };
        let x = at.x.clamp(290.0, 706.0);
        if self.jam && self.water < 0.13 {
            return self.bench;
        }
        if self.bench < PIN_X && self.rise() < 39.0 {
            return x.min(495.0);
        }
        let supported =
            (self.balance(x) - 0.5).abs() < 0.065 && (self.bridge.position - 0.5).abs() < 0.07;
        if self.bench < 630.0 && !supported {
            return x.min(596.0);
        }
        x
    }

    fn shadow(&self) -> f32 {
        324.0 + 1.6 * (self.bench() - 324.0)
    }

    fn found(&self) -> bool {
        (self.shadow() - PIN_X).abs() < 9.0
    }

    fn ready(&self) -> bool {
        self.bench() > 684.0 && self.tied && self.rise() >= 39.0 && self.arm == 2
    }
}

impl Station for Row {
    fn count(&self) -> u32 {
        9
    }

    fn prop(&self, id: u32) -> Option<Prop> {
        self.item(id)
    }

    fn tick(&mut self, dt: f32) {
        if self.read {
            return;
        }
        self.water += dt * (self.head() * (1.0 - self.water) - 0.07 * self.water);
        self.float.tick(dt, self.water);
        self.bridge.tick(dt, self.balance(self.bench()));
        if self.water >= 0.13 {
            self.jam = false;
        }
    }

    fn grab(&mut self, id: i32) {
        if matches!(id, 0 | 2 | 4 | 5) {
            self.grip.grab(id, self.prop(id as u32));
        }
    }

    fn drag(&mut self, at: Point) {
        if self.grip.at(0).is_some() && self.bench < PIN_X && self.water < 0.13 {
            // Once the wheel bears on the dry pin the visible carriage stops.
            // Its small elastic stroke still loads the wedge before release.
            if at.x > 496.0 {
                self.pin_loaded = true;
            } else if at.x < 494.5 {
                self.pin_loaded = false;
            }
        }
        self.grip.move_to(at);
    }

    fn release(&mut self) {
        let x = self.bench();
        let feed = self.head();
        let Some((id, at)) = self.grip.take() else {
            return;
        };
        match id {
            0 => {
                self.bench = x;
                self.jam = (self.jam || self.pin_loaded) && x == 495.0 && self.water < 0.13;
                self.pin_loaded = false;
            }
            2 => self.arm = nearest(at, &ARMS, 26.0).map_or(0, |i| i as u8 + 1),
            4 => {
                let pin = Point::new(PIN_X, 397.0 - self.rise());
                self.tied = self.marked && at.distance(pin) < 33.0;
            }
            5 => self.feed = feed,
            _ => {}
        }
    }

    fn cancel(&mut self) {
        self.grip.take();
        self.pin_loaded = false;
    }

    fn inspect(&mut self, id: i32) {
        if !self.grip.idle() {
            return;
        }
        if id == 1 && self.found() {
            self.marked = true;
        }
        if id == 6 && self.ready() {
            self.read = true;
        }
    }

    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => (f32::from(self.marked) + f32::from(self.tied) + f32::from(self.ready())) / 3.0,
            1 => self.water,
            3 => f32::from(self.read),
            4 => self.shadow(),
            5 => PIN_X,
            6 => self.head() * (1.0 - self.water),
            7 => (self.bridge.position - 0.5) * 0.64,
            8 => f32::from(self.jam),
            9 => self.rise(),
            _ => 0.0,
        }
    }

    fn saved(&self, field: usize) -> f32 {
        [
            self.bench,
            f32::from(self.arm),
            f32::from(self.marked),
            f32::from(self.tied),
            self.feed,
            self.water,
            self.bridge.position,
            f32::from(self.jam),
            f32::from(self.read),
        ]
        .get(field)
        .copied()
        .unwrap_or(0.0)
    }
}
