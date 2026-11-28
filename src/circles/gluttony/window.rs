use super::kitchen::{Kitchen, scalar};
use crate::core::checkpoint::slot;
use crate::core::props::{Point, Prop};
use crate::core::rig::{Grip, nearest};

const DRY: [Point; 3] = [
    Point::new(280., 306.),
    Point::new(348., 300.),
    Point::new(413., 308.),
];
const CLIPS: [Point; 2] = [Point::new(518., 327.), Point::new(567., 327.)];
const PIVOT: Point = Point::new(612., 383.);
const STAMP: Point = Point::new(655., 374.);

pub(super) struct Window {
    locations: [u8; 3],
    tilt: f32,
    lamp_y: f32,
    saved: bool,
}

impl Default for Window {
    fn default() -> Self {
        Self {
            locations: [0; 3],
            tilt: 0.06,
            lamp_y: 251.,
            saved: false,
        }
    }
}

impl Window {
    fn sheet(&self, id: usize) -> Point {
        self.locations[id]
            .checked_sub(1)
            .map_or(DRY[id], |slot| CLIPS[usize::from(slot)])
    }

    fn angle(&self, g: &Grip) -> f32 {
        g.at(3).map_or(self.tilt, |p| {
            (p.x - PIVOT.x).atan2(PIVOT.y - p.y).clamp(-0.93, 0.93)
        })
    }

    fn lamp(&self, g: &Grip) -> f32 {
        g.at(4).map_or(self.lamp_y, |p| p.y.clamp(249., 393.))
    }

    fn transmission(&self, g: &Grip) -> f32 {
        // Projected width of the opaque flap collapses as it swings edge-on.
        (self.angle(g).sin().abs() * 1.32).clamp(0., 1.)
    }

    fn relief(&self, g: &Grip) -> f32 {
        let dy = self.lamp(g) - CLIPS[1].y;
        let cosine = 53.0_f32 / 53.0_f32.hypot(dy);
        cosine.powi(10)
    }

    fn seam(&self, g: &Grip) -> bool {
        self.locations == [1, 0, 2] && g.at(0).is_none() && g.at(2).is_none()
    }

    fn legible(&self, g: &Grip) -> bool {
        self.seam(g) && self.transmission(g) > 0.72 && self.relief(g) > 0.78
    }
}

impl Kitchen for Window {
    const PROPS: u32 = 9;
    const HANDLES: u32 = 5;
    const FIELDS: usize = 6;

    fn item(&self, id: u32, g: &Grip) -> Option<Prop> {
        let edit = !self.saved;
        let p = match id {
            0..=2 => {
                let i = id as usize;
                return Some(g.show(
                    id,
                    Prop::material(215, self.sheet(i), self.locations[i] > 0, edit),
                ));
            }
            3 => {
                let a = self.angle(g);
                let mut p = Prop::material(
                    216,
                    Point::new(PIVOT.x + 52.0 * a.sin(), PIVOT.y - 52.0 * a.cos()),
                    self.transmission(g) > 0.72,
                    edit,
                );
                p.angle = a;
                p
            }
            4 => Prop::material(
                217,
                Point::new(679., self.lamp(g)),
                self.relief(g) > 0.78,
                edit,
            ),
            5 => Prop::material(218, STAMP, self.legible(g), edit && self.legible(g)),
            6 | 7 => Prop::material(218, CLIPS[id as usize - 6], false, false),
            8 => Prop::material(4, Point::new(455., 351.), true, false),
            _ => return None,
        };
        Some(p)
    }

    fn drop_at(&mut self, id: u32, p: Point) {
        match id {
            0..=2 => {
                let i = id as usize;
                let dest = nearest(p, &CLIPS, 26.).map_or(0, |n| n as u8 + 1);
                if dest == 0
                    || !self
                        .locations
                        .iter()
                        .enumerate()
                        .any(|(k, n)| k != i && *n == dest)
                {
                    self.locations[i] = dest;
                }
            }
            3 => self.tilt = (p.x - PIVOT.x).atan2(PIVOT.y - p.y).clamp(-0.93, 0.93),
            4 => self.lamp_y = p.y.clamp(249., 393.),
            _ => {}
        }
    }

    fn touch(&mut self, id: i32) {
        if id == 5 && self.legible(&Grip::default()) {
            self.saved = true;
        }
    }

    fn meter(&self, i: u32, g: &Grip) -> f32 {
        match i {
            0 => (self.transmission(g) + self.relief(g) + f32::from(self.seam(g))) / 3.,
            3 => f32::from(self.saved),
            4 => self.transmission(g),
            5 => self.relief(g),
            7 => f32::from(self.seam(g)),
            8 => self.angle(g),
            _ => 0.,
        }
    }

    fn saved(&self, i: usize) -> f32 {
        scalar(
            &[
                self.locations[0].into(),
                self.locations[1].into(),
                self.locations[2].into(),
                self.tilt,
                self.lamp_y,
                f32::from(self.saved),
            ],
            i,
        )
    }

    fn restore(d: &[f32]) -> Option<Self> {
        let &[a, b, c, tilt, lamp_y, read] = d else {
            return None;
        };
        if !(-0.93..=0.93).contains(&tilt)
            || !(249.0..=393.0).contains(&lamp_y)
            || !crate::core::checkpoint::bit(read)
        {
            return None;
        }
        let locations = [slot(a, 2)?, slot(b, 2)?, slot(c, 2)?];
        if locations
            .iter()
            .enumerate()
            .any(|(i, n)| *n > 0 && locations[..i].contains(n))
        {
            return None;
        }
        let stage = Self {
            locations,
            tilt,
            lamp_y,
            saved: read == 1.0,
        };
        (!stage.saved || stage.legible(&Grip::default())).then_some(stage)
    }
}
