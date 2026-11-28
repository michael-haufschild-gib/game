use crate::core::props::{Kind, Point, Pose, Prop};
use crate::physics::float::Float;
use crate::physics::hydraulics::{Lock, TRAVEL};

const HOME: Point = Point::new(325.0, 408.0);
const CRADLE_X: f32 = 491.0;
const ACCESS: f32 = 0.73;

#[derive(Clone, Copy)]
enum Ballast {
    Floor,
    Hand { at: Point, was_hooked: bool },
    Falling { at: Point, speed: f32 },
    Hook,
}

pub(crate) struct Bell {
    weight: Ballast,
    lock: Lock,
    float: Float,
    read: bool,
}

impl Bell {
    pub(crate) fn new() -> Self {
        Self {
            weight: Ballast::Floor,
            lock: Lock::default(),
            float: Float::resting(0.0),
            read: false,
        }
    }

    fn cradle(&self) -> Point {
        Point::new(CRADLE_X, 290.0 + TRAVEL * self.lock.open_fraction())
    }

    fn weight_at(&self) -> Point {
        match self.weight {
            Ballast::Floor => HOME,
            Ballast::Hand { at, .. } | Ballast::Falling { at, .. } => at,
            Ballast::Hook => self.cradle(),
        }
    }

    fn accessible(&self) -> bool {
        self.lock.water_fraction() >= ACCESS && self.float.y < 393.0
    }

    pub(crate) fn restore([weight, water, opening, read]: [f32; 4]) -> Option<Self> {
        if !crate::core::checkpoint::unit(water)
            || !crate::core::checkpoint::unit(opening)
            || !crate::core::checkpoint::bit(weight)
            || !crate::core::checkpoint::bit(read)
            || (read == 1.0 && water < ACCESS)
        {
            return None;
        }
        Some(Self {
            weight: if weight == 1.0 {
                Ballast::Hook
            } else {
                Ballast::Floor
            },
            lock: Lock::restore(water, opening),
            float: Float::resting(water),
            read: read == 1.0,
        })
    }
}

impl crate::core::station::Station for Bell {
    fn count(&self) -> u32 {
        4
    }

    fn prop(&self, id: u32) -> Option<Prop> {
        let gate = Point::new(569.0, 396.0 - TRAVEL * self.lock.open_fraction());
        let float = Point::new(673.0, self.float.y);
        let mut prop = match id {
            0 => Prop::new(Kind::Ballast, self.weight_at()),
            1 => Prop::new(Kind::Cradle, self.cradle()),
            2 => Prop::new(Kind::Gate, gate),
            3 => Prop::new(Kind::Register, float),
            _ => return None,
        };
        prop.interactive = !self.read && (id == 0 || (id == 3 && self.accessible()));
        prop.pose = match (id, self.weight) {
            (0, Ballast::Hand { .. }) => Pose::Held,
            (0 | 1, Ballast::Hook) => Pose::Active,
            (3, _) if self.accessible() => Pose::Active,
            _ => Pose::Rest,
        };
        Some(prop)
    }

    fn tick(&mut self, dt: f32) {
        self.lock.tick(dt, matches!(self.weight, Ballast::Hook));
        self.float.tick(dt, self.lock.water_fraction());
        let Ballast::Falling { at, speed } = self.weight else {
            return;
        };
        let speed = speed + dt * 620.0;
        let floor = HOME.y - (at.x - HOME.x).abs() * 0.055;
        let contact = at.y >= floor;
        let travel = (125.0 * dt).min((at.x - HOME.x).abs());
        let x = if contact {
            at.x + (HOME.x - at.x).signum() * travel
        } else {
            at.x
        };
        let y = (at.y + dt * speed).min(HOME.y - (x - HOME.x).abs() * 0.055);
        self.weight = if (x - HOME.x).abs() < 0.1 && y >= HOME.y - 0.1 {
            Ballast::Floor
        } else {
            Ballast::Falling {
                at: Point::new(x, y),
                speed: if contact { 0.0 } else { speed },
            }
        };
    }

    fn grab(&mut self, id: i32) {
        if id != 0 || self.read || matches!(self.weight, Ballast::Hand { .. }) {
            return;
        }
        self.weight = Ballast::Hand {
            at: self.weight_at(),
            was_hooked: matches!(self.weight, Ballast::Hook),
        };
    }

    fn drag(&mut self, at: Point) {
        if let Ballast::Hand { was_hooked, .. } = self.weight {
            let at = Point::new(at.x.clamp(258.0, 742.0), at.y.clamp(162.0, HOME.y));
            self.weight = Ballast::Hand { at, was_hooked };
        }
    }

    fn release(&mut self) {
        if let Ballast::Hand { at, .. } = self.weight {
            self.weight = if at.distance(self.cradle()) <= 34.0 {
                Ballast::Hook
            } else {
                Ballast::Falling { at, speed: 0.0 }
            };
        }
    }

    fn cancel(&mut self) {
        if let Ballast::Hand { was_hooked, .. } = self.weight {
            self.weight = if was_hooked {
                Ballast::Hook
            } else {
                Ballast::Floor
            };
        }
    }

    fn inspect(&mut self, id: i32) {
        if id == 3 && self.accessible() {
            self.read = true;
        }
    }

    fn meter(&self, field: u32) -> f32 {
        match field {
            0 | 1 => self.lock.water_fraction(),
            2 => self.lock.open_fraction(),
            3 => f32::from(self.read),
            6 => self.lock.flow(),
            7 => self.lock.feeder_depth(),
            _ => 0.0,
        }
    }

    fn saved(&self, field: usize) -> f32 {
        let hooked = matches!(
            self.weight,
            Ballast::Hook
                | Ballast::Hand {
                    was_hooked: true,
                    ..
                }
        );
        [
            f32::from(hooked),
            self.lock.water_fraction(),
            self.lock.open_fraction(),
            f32::from(self.read),
        ]
        .get(field)
        .copied()
        .unwrap_or(0.0)
    }
}
