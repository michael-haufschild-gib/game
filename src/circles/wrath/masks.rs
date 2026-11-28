use super::material::{Fitting::*, flag, span, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const TIES: [Point; 2] = [xy(529.0, 378.0), xy(491.0, 348.0)];
const POST: [Point; 3] = [xy(382.0, 360.0), xy(491.0, 348.0), xy(655.0, 356.0)];

#[derive(Clone)]
pub(super) struct Masks {
    length: [f32; 2],
    ring: u8,
    berth: [f32; 3],
    tracer: f32,
    heard: bool,
}

impl Default for Masks {
    fn default() -> Self {
        Self {
            length: [0.11, 0.15],
            ring: 1,
            berth: [474.0, 392.0, 565.0],
            tracer: 0.10,
            heard: false,
        }
    }
}

impl Masks {
    fn points(&self) -> [Point; 3] {
        [
            xy(self.berth[0], 381.0),
            xy(521.0, self.berth[1]),
            xy(self.berth[2], 377.0),
        ]
    }
    fn clear(&self) -> bool {
        let [left, center, right] = self.points();
        center.y < 359.0 && center.x - left.x > 70.0 && right.x - center.x > 71.0
    }
    fn on_rope(&self, tracer: f32) -> Point {
        let segment = (tracer * 3.0).min(2.999);
        let index = segment as usize;
        let t = segment.fract();
        let anchor = if index == 1 && self.ring == 1 {
            TIES[0]
        } else {
            POST[index]
        };
        let end = self.points()[index];
        xy(
            anchor.x + (end.x - anchor.x) * t,
            anchor.y + (end.y - anchor.y) * t + 8.0 * (t * std::f32::consts::PI).sin(),
        )
    }

    fn trace(&self, point: Point) -> f32 {
        let mut closest = self.tracer;
        let mut distance = self.on_rope(closest).distance(point);
        for tooth in 0..=72 {
            let candidate = tooth as f32 / 72.0;
            let gap = self.on_rope(candidate).distance(point);
            if gap + 0.35 < distance {
                closest = candidate;
                distance = gap;
            }
        }
        closest
    }
}

impl Work<8> for Masks {
    const COUNT: u32 = 10;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.heard;
        let anchor = self
            .ring
            .checked_sub(1)
            .map_or(xy(514.0, 401.0), |n| TIES[usize::from(n)]);
        Some(match id {
            0 => Bead.at(self.on_rope(self.tracer), false, free),
            1 => Mooring.at(anchor, self.ring == 2, free),
            2 => Painter.at(xy(375.0, 349.0 + 51.0 * self.length[0]), false, free),
            3 => Painter.at(xy(662.0, 349.0 + 51.0 * self.length[1]), false, free),
            4..=6 => Mask.at(self.points()[(id - 4) as usize], false, false),
            7 | 8 => Bollard.at(TIES[(id - 7) as usize], false, false),
            9 => Ferry.at(xy(523.0, 394.0), self.clear(), free && self.clear()),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 2 | 3 => Handle::Rail,
            1 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 1 {
            self.ring = 0;
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.tracer = self.trace(at);
        }
        if id == 2 || id == 3 {
            self.length[(id - 2) as usize] = span(at.y, 349.0, 400.0);
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 1 {
            self.ring = nearest(at, &TIES, 26.0).map_or(0, |n| n as u8 + 1);
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 9 {
            self.heard = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.heard {
            return;
        }
        let target = [
            482.0 - 65.0 * self.length[0],
            if self.ring == 2 { 349.0 } else { 394.0 },
            555.0 + 66.0 * self.length[1],
        ];
        for (position, rest) in self.berth.iter_mut().zip(target) {
            *position += (rest - *position) * (dt * 3.6).min(1.0);
        }
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => f32::from(self.clear()),
            3 => f32::from(self.heard),
            4 => self.berth[0],
            5 => self.berth[2],
            7 => self.berth[1],
            8 => self.tracer,
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 8] {
        [
            self.length[0],
            self.length[1],
            f32::from(self.ring),
            self.berth[0],
            self.berth[1],
            self.berth[2],
            self.tracer,
            f32::from(self.heard),
        ]
    }
    fn read([l, r, ring, a, b, c, tracer, end]: [f32; 8]) -> Option<Self> {
        let out = Self {
            length: [l, r],
            ring: slot(ring, 2)?,
            berth: [a, b, c],
            tracer,
            heard: flag(end)?,
        };
        let moving = (416.0..=483.0).contains(&a)
            && (348.0..=395.0).contains(&b)
            && (554.0..=622.0).contains(&c);
        ([l, r, tracer].into_iter().all(unit) && moving && (!out.heard || out.clear()))
            .then_some(out)
    }
}
