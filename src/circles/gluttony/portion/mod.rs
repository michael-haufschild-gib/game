mod scenery;

use super::kitchen::{Kitchen, scalar};
use crate::core::checkpoint::unit;
use crate::core::props::{Point, Prop};
use crate::core::rig::Grip;

const BIND: Point = Point::new(487., 336.);
const SHOE: Point = Point::new(646., 381.);
const SLIP: Point = Point::new(294., 385.);
const LEAF: Point = Point::new(350., 304.);
const CENTRE: f32 = 497.;

pub(super) struct Portion {
    back: f32,
    hinged: bool,
    left: f32,
    right: f32,
    platen: f32,
    lamp: f32,
    slip: bool,
    marks: [f32; 2],
    public: bool,
}

impl Default for Portion {
    fn default() -> Self {
        Self {
            back: 0.,
            hinged: false,
            left: 365.,
            right: 666.,
            platen: 0.,
            lamp: 249.,
            slip: false,
            marks: [0.; 2],
            public: false,
        }
    }
}

impl Portion {
    fn back(&self, g: &Grip) -> f32 {
        g.at(0)
            .map_or(self.back, |p| ((569. - p.x) / 164.).clamp(0., 1.))
    }
    fn press(&self, g: &Grip) -> f32 {
        g.at(4)
            .map_or(self.platen, |p| ((p.y - 253.) / 64.).clamp(0., 1.))
    }
    fn lamp(&self, g: &Grip) -> f32 {
        g.at(5).map_or(self.lamp, |p| p.y.clamp(247., 394.))
    }
    fn arms(&self, g: &Grip) -> [f32; 2] {
        [
            g.at(2).map_or(self.left, |p| p.x.clamp(323., 465.)),
            g.at(3).map_or(self.right, |p| p.x.clamp(531., 693.)),
        ]
    }
    fn skew(&self, g: &Grip) -> f32 {
        let [left, right] = self.arms(g);
        (3. * (right - CENTRE) - 2. * (CENTRE - left)) / 610.
    }
    fn contrast(&self, g: &Grip) -> f32 {
        (1. - (self.lamp(g) - 349.).abs() / 76.).max(0.)
    }
    fn contact(&self, g: &Grip) -> [f32; 2] {
        let skew = self.skew(g) * 2.8;
        [
            (self.press(g) - skew).clamp(0., 1.),
            (self.press(g) + skew).clamp(0., 1.),
        ]
    }
    fn legible(&self, g: &Grip) -> bool {
        self.back(g) > 0.91
            && self.hinged
            && self.slip
            && self.marks.iter().all(|v| *v > 0.70)
            && self.contrast(g) > 0.71
    }
}

impl Kitchen for Portion {
    const PROPS: u32 = 10;
    const HANDLES: u32 = 7;
    const FIELDS: usize = 10;

    fn item(&self, id: u32, g: &Grip) -> Option<Prop> {
        self.scenery(id, g)
    }

    fn drop_at(&mut self, id: u32, p: Point) {
        match id {
            0 => self.back = ((569. - p.x) / 164.).clamp(0., 1.),
            1 => self.hinged = p.distance(BIND) < 27.,
            2 => self.left = p.x.clamp(323., 465.),
            3 => self.right = p.x.clamp(531., 693.),
            4 => self.platen = ((p.y - 253.) / 64.).clamp(0., 1.),
            5 => self.lamp = p.y.clamp(247., 394.),
            6 => self.slip = p.distance(SHOE) < 26.,
            _ => {}
        }
    }

    fn touch(&mut self, id: i32) {
        if id == 7 && self.legible(&Grip::default()) {
            self.public = true;
        }
    }

    fn tick(&mut self, dt: f32, g: &Grip) {
        if self.public || self.back(g) < 0.91 || !self.hinged || g.at(1).is_some() {
            return;
        }
        let pressures = self.contact(g);
        for (mark, pressure) in self.marks.iter_mut().zip(pressures) {
            *mark = (*mark + dt * (pressure - 0.67).max(0.) * 2.6).min(1.);
        }
    }

    fn meter(&self, i: u32, g: &Grip) -> f32 {
        match i {
            0 => (self.marks[0] + self.marks[1]) * 0.5,
            2 => self.press(g),
            3 => f32::from(self.public),
            4 => self.marks[0],
            5 => self.marks[1],
            7 => self.skew(g),
            8 => self.contrast(g),
            _ => 0.,
        }
    }

    fn saved(&self, i: usize) -> f32 {
        scalar(
            &[
                self.back,
                f32::from(self.hinged),
                self.left,
                self.right,
                self.platen,
                self.lamp,
                f32::from(self.slip),
                self.marks[0],
                self.marks[1],
                f32::from(self.public),
            ],
            i,
        )
    }

    fn restore(d: &[f32]) -> Option<Self> {
        let &[back, hinge, left, right, platen, lamp, slip, a, b, read] = d else {
            return None;
        };
        if ![back, platen, a, b].into_iter().all(unit)
            || ![hinge, slip, read]
                .into_iter()
                .all(crate::core::checkpoint::bit)
        {
            return None;
        }
        if !(323.0..=465.0).contains(&left)
            || !(531.0..=693.0).contains(&right)
            || !(247.0..=394.0).contains(&lamp)
        {
            return None;
        }
        let s = Self {
            back,
            hinged: hinge == 1.,
            left,
            right,
            platen,
            lamp,
            slip: slip == 1.,
            marks: [a, b],
            public: read == 1.,
        };
        (!s.public || s.legible(&Grip::default())).then_some(s)
    }
}
