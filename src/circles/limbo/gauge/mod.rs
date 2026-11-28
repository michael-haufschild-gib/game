mod cord;
pub(crate) mod plank;
mod scenery;
use crate::core::checkpoint::unit;
use crate::core::props::{Point, Prop};
use crate::core::rig::Grip;
use crate::core::station::Station;

const CAPACITY: f32 = 1.32;
const AREA_B: f32 = 1.4;
const HOOK: Point = Point::new(274.0, 391.0);
const LOWER: Point = Point::new(439.0, 402.0);
const UPPER: Point = Point::new(439.0, 334.0);
const EXIT: Point = Point::new(730.0, 337.0);

fn level(depth: f32) -> f32 {
    425.0 - 104.0 * depth
}

pub(crate) struct Gauge {
    a: f32,
    reading: f32,
    flow: f32,
    diverted: f32,
    opening: f32,
    shelf: f32,
    clear: bool,
    crossed: bool,
    grip: Grip,
    cord: cord::Cord,
    plank: plank::Plank,
}

impl Default for Gauge {
    fn default() -> Self {
        Self {
            a: 1.18,
            reading: 0.12,
            flow: 0.0,
            diverted: 0.0,
            opening: 0.0,
            shelf: 412.0,
            clear: false,
            crossed: false,
            grip: Grip::default(),
            cord: cord::Cord::default(),
            plank: plank::Plank::default(),
        }
    }
}

impl Gauge {
    fn depth_b(&self) -> f32 {
        (CAPACITY - self.a) / AREA_B
    }

    fn diverted(&self) -> f32 {
        self.grip
            .at(1)
            .map_or(self.diverted, |pt| ((pt.x - 303.0) / 76.0).clamp(0.0, 1.0))
    }

    fn opening(&self) -> f32 {
        self.grip
            .at(2)
            .map_or(self.opening, |pt| ((413.0 - pt.y) / 63.0).clamp(0.0, 1.0))
    }

    fn shelf(&self) -> f32 {
        self.grip
            .at(3)
            .map_or(self.shelf, |pt| pt.y.clamp(320.0, 415.0))
    }

    fn docked(&self) -> bool {
        let level_a = level(self.a);
        self.clear
            && self.opening() > 0.25
            && (self.a - self.depth_b()).abs() < 0.023
            && (level(self.reading) - level_a).abs() < 2.5
            && (self.shelf() - level_a).abs() < 6.0
            && level_a > 353.0
    }

    pub(crate) fn restore(
        [a, read, diverted, opening, shelf, clear, end]: [f32; 7],
    ) -> Option<Self> {
        if !(0.0..=CAPACITY).contains(&a) || !(0.0..=CAPACITY).contains(&read) {
            return None;
        }
        if !unit(diverted) || !unit(opening) || !(320.0..=415.0).contains(&shelf) {
            return None;
        }
        if !crate::core::checkpoint::bit(clear) || !crate::core::checkpoint::bit(end) {
            return None;
        }
        let mut state = Self {
            a,
            reading: read,
            diverted,
            opening,
            shelf,
            clear: clear == 1.0,
            crossed: end == 1.0,
            ..Self::default()
        };
        state.plank = plank::Plank::restored(state.docked(), shelf);
        (!state.crossed || state.docked()).then_some(state)
    }
}

impl Station for Gauge {
    fn count(&self) -> u32 {
        9
    }

    fn prop(&self, id: u32) -> Option<Prop> {
        self.item(id)
    }

    fn tick(&mut self, dt: f32) {
        self.cord.tick(dt);
        self.plank.tick(dt, self.docked(), self.shelf());
        if self.crossed {
            return;
        }
        let head = self.a - self.depth_b();
        let through_pipe = self.opening() * 0.72 * head.signum() * head.abs().sqrt();
        // Scenery pump takes from B. Diverting the spout back over B closes
        // that external circulation and lets the submerged connection equalize.
        let pump = (1.0 - self.diverted()) * 0.27 * self.depth_b().clamp(0.0, 0.08) / 0.08;
        self.a = (self.a + dt * (pump - through_pipe)).clamp(0.0, CAPACITY);
        self.flow = through_pipe.abs();
        if self.clear {
            self.reading += (self.a - self.reading) * (dt * 3.2).min(1.0);
        }
    }

    fn grab(&mut self, id: i32) {
        if (0..=3).contains(&id) {
            self.grip.grab(id, self.prop(id as u32));
        }
    }

    fn drag(&mut self, point: Point) {
        self.grip.move_to(point);
    }

    fn release(&mut self) {
        let diverted = self.diverted();
        let opening = self.opening();
        let shelf = self.shelf();
        let Some((id, at)) = self.grip.take() else {
            return;
        };
        match id {
            0 => {
                self.clear |= at.distance(LOWER) <= 28.0;
                self.cord.let_go(at);
            }
            1 => self.diverted = diverted,
            2 => self.opening = opening,
            3 => self.shelf = shelf,
            _ => {}
        }
    }

    fn cancel(&mut self) {
        self.grip.take();
    }

    fn inspect(&mut self, id: i32) {
        if !self.grip.idle() {
            return;
        }
        if id == 6 && self.docked() {
            self.crossed = true;
        }
    }

    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => {
                (f32::from(self.clear)
                    + self.opening()
                    + self.diverted()
                    + f32::from(self.docked()))
                    / 4.0
            }
            1 => self.a / CAPACITY,
            2 => self.opening(),
            3 => f32::from(self.crossed),
            4 => level(self.a),
            5 => self.shelf(),
            6 => self.flow,
            7 => level(self.depth_b()),
            8 => level(self.reading),
            9 => f32::from(self.docked() && self.plank.seated(self.shelf())),
            _ => 0.0,
        }
    }

    fn saved(&self, field: usize) -> f32 {
        [
            self.a,
            self.reading,
            self.diverted,
            self.opening,
            self.shelf,
            f32::from(self.clear),
            f32::from(self.crossed),
        ]
        .get(field)
        .copied()
        .unwrap_or(0.0)
    }
}
