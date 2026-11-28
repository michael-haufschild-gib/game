use crate::core::props::{Kind, Point, Pose, Prop};

const RAIL_START: f32 = 290.0;
const RAIL_END: f32 = 495.0;
const POST_X: f32 = 536.0;
const TARGET_X: f32 = 650.0;
const PENUMBRA: f32 = 8.0;

pub(crate) struct Seat {
    lamp: f32,
    previous: Option<f32>,
    open: bool,
}

/// Intersect a ray through an occluding cutout with the sheet behind it.
/// z is the fraction of the distance from the lamp's rail to the sheet.
fn shadow(lamp: f32, cutout: f32, z: f32) -> f32 {
    lamp + (cutout - lamp) / z
}

impl Seat {
    pub(crate) fn new() -> Self {
        Self {
            lamp: RAIL_START,
            previous: None,
            open: false,
        }
    }

    fn projected(&self) -> f32 {
        shadow(self.lamp, POST_X, 1.0 / 1.9)
    }

    fn aligned(&self) -> bool {
        (self.projected() - TARGET_X).abs() <= PENUMBRA
    }

    pub(crate) fn restore([position, spare_a, spare_b, open]: [f32; 4]) -> Option<Self> {
        if !crate::core::checkpoint::unit(position)
            || spare_a != 0.0
            || spare_b != 0.0
            || !crate::core::checkpoint::bit(open)
        {
            return None;
        }
        let scene = Self {
            lamp: RAIL_START + (RAIL_END - RAIL_START) * position,
            previous: None,
            open: open == 1.0,
        };
        (!scene.open || scene.aligned()).then_some(scene)
    }
}

impl crate::core::station::Station for Seat {
    fn count(&self) -> u32 {
        4
    }

    fn prop(&self, id: u32) -> Option<Prop> {
        let mut prop = match id {
            0 => Prop::new(Kind::Lamp, Point::new(self.lamp, 400.0)),
            1 => Prop::new(Kind::Seat, Point::new(588.0, 373.0)),
            2 => Prop::new(Kind::Screen, Point::new(659.0, 285.0)),
            3 => Prop::new(Kind::Post, Point::new(POST_X, 345.0)),
            _ => return None,
        };
        prop.interactive = !self.open && (id == 0 || (id == 1 && self.aligned()));
        prop.pose = match id {
            0 if self.previous.is_some() => Pose::Held,
            1 if self.open || self.aligned() => Pose::Active,
            _ => Pose::Rest,
        };
        if id == 1 && self.open {
            prop.angle = -std::f32::consts::FRAC_PI_2;
        }
        Some(prop)
    }

    fn grab(&mut self, id: i32) {
        if id == 0 && !self.open && self.previous.is_none() {
            self.previous = Some(self.lamp);
        }
    }

    fn drag(&mut self, at: Point) {
        if self.previous.is_some() {
            self.lamp = at.x.clamp(RAIL_START, RAIL_END);
        }
    }

    fn release(&mut self) {
        self.previous = None;
    }

    fn cancel(&mut self) {
        if let Some(original) = self.previous.take() {
            self.lamp = original;
        }
    }

    fn inspect(&mut self, id: i32) {
        if id == 1 && self.aligned() && self.previous.is_none() {
            self.open = true;
        }
    }

    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => (1.0 - (self.projected() - TARGET_X).abs() / 108.0).clamp(0.0, 1.0),
            3 => f32::from(self.open),
            4 => self.projected(),
            5 => TARGET_X,
            8 => shadow(self.lamp, 588.0, 0.72),
            _ => 0.0,
        }
    }

    fn saved(&self, field: usize) -> f32 {
        let committed = self.previous.unwrap_or(self.lamp);
        [
            (committed - RAIL_START) / (RAIL_END - RAIL_START),
            0.0,
            0.0,
            f32::from(self.open),
        ]
        .get(field)
        .copied()
        .unwrap_or(0.0)
    }
}
