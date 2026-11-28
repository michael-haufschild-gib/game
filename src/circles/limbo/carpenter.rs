use crate::core::checkpoint::slot;
use crate::core::props::{Kind, Point, Prop};
use crate::core::rig::{Grip, nearest};
use crate::core::station::Station;

const HOMES: [Point; 2] = [Point::new(230.0, 411.0), Point::new(316.0, 422.0)];
const SHOES: [Point; 2] = [Point::new(420.0, 406.0), Point::new(492.0, 406.0)];
const LENGTH: [f32; 2] = [104.0, 147.5];
const HINGE: Point = Point::new(626.0, 329.0);

pub(crate) struct Carpenter {
    braces: [u8; 2],
    foot: f32,
    lamp: f32,
    opened: bool,
    grip: Grip,
}

impl Default for Carpenter {
    fn default() -> Self {
        Self {
            braces: [0; 2],
            foot: 559.0,
            lamp: 302.0,
            opened: false,
            grip: Grip::default(),
        }
    }
}

impl Carpenter {
    fn timber(&self, id: u32) -> Prop {
        let i = id as usize;
        let slot = self.braces[i].checked_sub(1);
        let at = slot.map_or(HOMES[i], |n| SHOES[usize::from(n)]);
        let kind = [Kind::ShortBrace, Kind::LongBrace][i];
        let mut board = self
            .grip
            .show(id, Prop::staged(kind, at, slot.is_some(), !self.opened));
        board.angle = if board.pose == crate::core::props::Pose::Active {
            let tilt = self.angle();
            let dx = self.foot() + 96. * tilt.sin() - at.x;
            let dy = 406. - 96. * tilt.cos() - at.y;
            dy.atan2(dx)
        } else {
            -1.06
        };
        board
    }

    fn foot(&self) -> f32 {
        self.grip
            .at(2)
            .map_or(self.foot, |pt| pt.x.clamp(507.0, 570.0))
    }

    fn lamp(&self) -> f32 {
        self.grip
            .at(3)
            .map_or(self.lamp, |pt| pt.x.clamp(290.0, 462.0))
    }

    // Each fixed-length brace meets a pin 96 units above the foot. Its triangle
    // determines the inclination the brace can support in that particular shoe.
    fn incline(&self, brace: usize) -> Option<f32> {
        let socket = self.braces[brace].checked_sub(1)?;
        if self.grip.at(brace as u32).is_some() {
            return None;
        }
        let dx = self.foot() - SHOES[usize::from(socket)].x;
        let h = 96.0;
        let sin = (LENGTH[brace].powi(2) - dx * dx - h * h) / (2.0 * dx * h);
        Some(sin.clamp(-0.8, 0.8).asin())
    }

    fn angle(&self) -> f32 {
        let aims = [self.incline(0), self.incline(1)];
        let occupied = aims.iter().flatten().count();
        if occupied == 0 {
            return 0.24;
        }
        aims.into_iter().flatten().sum::<f32>() / occupied as f32
    }

    fn squared(&self) -> bool {
        self.incline(0)
            .zip(self.incline(1))
            .is_some_and(|(a, b)| a.abs().max(b.abs()) < 0.074)
    }

    fn shadow(&self) -> f32 {
        let edge = self.foot() + 96.0 * self.angle().sin();
        self.lamp() + 1.7 * (edge - self.lamp())
    }

    fn fits(&self) -> bool {
        self.squared() && (self.shadow() - HINGE.x).abs() <= 9.0
    }

    pub(crate) fn restore([short, long, foot, lamp, done]: [f32; 5]) -> Option<Self> {
        let braces = [slot(short, 2)?, slot(long, 2)?];
        if braces[0] != 0 && braces[0] == braces[1] {
            return None;
        }
        if !(507.0..=570.0).contains(&foot)
            || !(290.0..=462.0).contains(&lamp)
            || !crate::core::checkpoint::bit(done)
        {
            return None;
        }
        let state = Self {
            braces,
            foot,
            lamp,
            opened: done == 1.0,
            grip: Grip::default(),
        };
        (!state.opened || state.fits()).then_some(state)
    }
}

impl Station for Carpenter {
    fn count(&self) -> u32 {
        7
    }

    fn prop(&self, id: u32) -> Option<Prop> {
        let free = !self.opened;
        let mut item = match id {
            0 | 1 => return Some(self.timber(id)),
            2 => Prop::staged(
                Kind::Flat,
                Point::new(self.foot(), 406.0),
                self.squared(),
                free,
            ),
            3 => Prop::staged(
                Kind::Lamp,
                Point::new(self.lamp(), 364.0),
                self.fits(),
                free,
            ),
            4 => Prop::staged(Kind::Door, HINGE, self.fits(), free && self.fits()),
            5..=6 => Prop::new(Kind::Mortise, SHOES[id as usize - 5]),
            _ => return None,
        };
        if id == 2 {
            item.angle = self.angle();
        }
        if id == 4 && self.opened {
            item.angle = 1.3;
        }
        Some(self.grip.constrained(id, item))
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
        let foot = self.foot();
        let lamp = self.lamp();
        let Some((id, at)) = self.grip.take() else {
            return;
        };
        match id {
            0 | 1 => {
                let dest = nearest(at, &SHOES, 29.0).map_or(0, |i| i as u8 + 1);
                if dest == 0 || self.braces[1 - id as usize] != dest {
                    self.braces[id as usize] = dest;
                }
            }
            2 => self.foot = foot,
            3 => self.lamp = lamp,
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
        if id == 4 && self.fits() {
            self.opened = true;
        }
    }

    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => {
                (f32::from(self.braces[0] != 0)
                    + f32::from(self.braces[1] != 0)
                    + f32::from(self.squared())
                    + f32::from(self.fits()))
                    / 4.0
            }
            3 => f32::from(self.opened),
            4 => self.shadow(),
            5 => HINGE.x,
            8 => self.angle(),
            _ => 0.0,
        }
    }

    fn saved(&self, field: usize) -> f32 {
        [
            f32::from(self.braces[0]),
            f32::from(self.braces[1]),
            self.foot,
            self.lamp,
            f32::from(self.opened),
        ]
        .get(field)
        .copied()
        .unwrap_or(0.0)
    }
}
