use crate::core::checkpoint::slot;
use crate::core::props::{Kind, Point, Prop};
use crate::core::rig::{Grip, nearest};
use crate::core::station::Station;

const SHOULD: Point = Point::new(469.0, 311.0);
const LAMP: Point = Point::new(365.0, 384.0);
const LATCH: Point = Point::new(645.0, 319.0);
const STEP_X: f32 = 592.0;
// The ordinary grip lies at (322, 402) when the brass pin is off both joints.
const ROD_REST: Point = Point::new(345.0, 363.0);

fn along(origin: Point, angle: f32, distance: f32) -> Point {
    Point::new(
        origin.x + distance * angle.cos(),
        origin.y + distance * angle.sin(),
    )
}

fn project(at: Point, scale: f32) -> Point {
    Point::new(
        LAMP.x + (at.x - LAMP.x) * scale,
        LAMP.y + (at.y - LAMP.y) * scale,
    )
}

pub(crate) struct Usher {
    shoulder: f32,
    joint: u8,
    stool: f32,
    shutter: f32,
    open: bool,
    grip: Grip,
}

impl Default for Usher {
    fn default() -> Self {
        Self {
            shoulder: -0.48,
            joint: 1,
            stool: 394.0,
            shutter: 0.0,
            open: false,
            grip: Grip::default(),
        }
    }
}

impl Usher {
    fn angle(&self) -> f32 {
        self.grip.at(0).map_or(self.shoulder, |p| {
            (p.y - SHOULD.y).atan2(p.x - SHOULD.x).clamp(-0.8, 0.68)
        })
    }

    fn elbow(&self) -> Point {
        along(SHOULD, self.angle(), 64.0)
    }

    fn wrist(&self) -> Point {
        // Moving the rod to the outer pin reverses leverage and doubles the
        // forearm excursion for a given shoulder displacement.
        let fore = if self.joint == 2 {
            0.5 - 1.8 * self.angle()
        } else {
            -0.75 - 0.20 * self.angle()
        };
        along(self.elbow(), fore, 58.0)
    }

    fn stool(&self) -> f32 {
        self.grip
            .at(2)
            .map_or(self.stool, |p| p.x.clamp(376.0, 596.0))
    }

    fn aperture(&self) -> f32 {
        self.grip
            .at(3)
            .map_or(self.shutter, |p| ((396.0 - p.y) / 84.0).clamp(0.0, 1.0))
    }

    fn stool_shadow(&self) -> f32 {
        project(Point::new(self.stool(), 392.0), 1.5).x
    }

    fn ready(&self) -> bool {
        self.aperture() > 0.62
            && self.joint == 2
            && project(self.wrist(), 1.25).distance(LATCH) < 6.5
            && (self.stool_shadow() - STEP_X).abs() < 8.0
    }

    pub(crate) fn restore([angle, joint, stool, shutter, open]: [f32; 5]) -> Option<Self> {
        let joint = slot(joint, 2)?;
        if !(-0.8..=0.68).contains(&angle) || !(376.0..=596.0).contains(&stool) {
            return None;
        }
        if !crate::core::checkpoint::unit(shutter) || !crate::core::checkpoint::bit(open) {
            return None;
        }
        let stage = Self {
            shoulder: angle,
            joint,
            stool,
            shutter,
            open: open == 1.0,
            grip: Grip::default(),
        };
        (!stage.open || stage.ready()).then_some(stage)
    }
}

impl Station for Usher {
    fn count(&self) -> u32 {
        7
    }

    fn prop(&self, id: u32) -> Option<Prop> {
        let edit = !self.open;
        let mut item = match id {
            0 => Prop::staged(Kind::Arm, self.elbow(), false, edit),
            1 => {
                let at = [ROD_REST, self.elbow(), self.wrist()][usize::from(self.joint)];
                return Some(
                    self.grip
                        .show(1, Prop::staged(Kind::Rod, at, self.joint != 0, edit)),
                );
            }
            2 => Prop::staged(Kind::Stool, Point::new(self.stool(), 404.0), false, edit),
            3 => Prop::staged(
                Kind::Shutter,
                Point::new(365.0, 396.0 - 84.0 * self.aperture()),
                self.aperture() > 0.62,
                edit,
            ),
            4 => Prop::staged(Kind::Latch, LATCH, self.ready(), edit && self.ready()),
            5 => Prop::new(Kind::WristEye, self.wrist()),
            6 => Prop::new(Kind::ElbowEye, self.elbow()),
            _ => return None,
        };
        if id == 0 {
            item.angle = self.angle();
        }
        if id == 5 || id == 6 {
            item.visible = self.aperture() > 0.28;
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
        let angle = self.angle();
        let aperture = self.aperture();
        let stool = self.stool();
        let pins = [self.elbow(), self.wrist()];
        let Some((id, at)) = self.grip.take() else {
            return;
        };
        match id {
            0 => self.shoulder = angle,
            1 => self.joint = nearest(at, &pins, 26.0).map_or(0, |n| n as u8 + 1),
            2 => self.stool = stool,
            3 => self.shutter = aperture,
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
        if id == 4 && self.ready() {
            self.open = true;
        }
    }

    fn meter(&self, field: u32) -> f32 {
        let tip = project(self.wrist(), 1.25);
        match field {
            0 => (self.aperture() + f32::from(self.joint == 2) + f32::from(self.ready())) / 3.0,
            3 => f32::from(self.open),
            4 => tip.x,
            5 => LATCH.x,
            7 => tip.y,
            8 => self.stool_shadow(),
            9 => STEP_X,
            10 => self.aperture(),
            _ => 0.0,
        }
    }

    fn saved(&self, field: usize) -> f32 {
        [
            self.shoulder,
            f32::from(self.joint),
            self.stool,
            self.shutter,
            f32::from(self.open),
        ]
        .get(field)
        .copied()
        .unwrap_or(0.0)
    }
}
