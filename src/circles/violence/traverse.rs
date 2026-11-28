use super::hardware::{Piece::*, flag, p, span};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const NEAR: Point = p(474.0, 372.0);
const FAR: Point = p(647.0, 352.0);
const EYE: Point = p(600.0, 348.0);

#[derive(Clone)]
pub(super) struct Traverse {
    post: u8,
    weighted: bool,
    routed: bool,
    x: f32,
    guide: f32,
    gap: f32,
    done: bool,
}
impl Default for Traverse {
    fn default() -> Self {
        Self {
            post: 0,
            weighted: true,
            routed: false,
            x: 518.0,
            guide: 0.18,
            gap: 0.83,
            done: false,
        }
    }
}
impl Traverse {
    fn post_end(&self, free: bool) -> Prop {
        let foot = self
            .post
            .checked_sub(1)
            .map_or(p(308., 423.), |n| self.spots()[usize::from(n)]);
        let mut post = StandProp.at(foot, self.post > 0, free);
        post.angle = match self.post {
            1 | 3 => (-84.0_f32).atan2(16.),
            2 => (-64.0_f32).atan2(8.),
            _ => (-58.0_f32).atan2(38.),
        };
        post
    }
    fn carriage(&self) -> Point {
        p(self.x, 373.0 + (1.0 - self.gap) * 13.0)
    }
    fn center(&self) -> bool {
        (self.guide - 0.65).abs() < 0.13
    }
    fn spots(&self) -> [Point; 3] {
        [NEAR, self.carriage(), FAR]
    }
    fn lift_force(&self) -> f32 {
        if self.post == 1 {
            0.98
        } else if self.routed && self.weighted {
            0.22
        } else {
            0.83
        }
    }
}
impl Work<7> for Traverse {
    const COUNT: u32 = 11;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.done;
        let car = self.carriage();
        Some(match id {
            0 => self.post_end(free),
            1 => Pig.at(
                if self.weighted {
                    p(car.x + 3.0, car.y - 12.0)
                } else {
                    p(367.0, 406.0)
                },
                self.weighted,
                free,
            ),
            2 => Bight.at(
                if self.routed { EYE } else { p(445.0, 349.0) },
                self.routed,
                free && self.post == 1 && !self.weighted,
            ),
            3 => Trolley.at(car, self.x > 615.0, true),
            4 => Guide.at(p(674.0, 341.0 + 55.0 * self.guide), self.center(), free),
            5 => Brace.at(p(649.0, 380.0), self.post == 3, free && self.post == 3),
            6 => Mortise.at(NEAR, false, false),
            7 => Mortise.at(car, false, false),
            8 => Hawse.at(EYE, false, false),
            9 => Mortise.at(FAR, false, false),
            10 => Curtain.at(p(461.0, 408.0 - 64.0 * self.gap), false, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0..=2 => Handle::Loose,
            3 | 4 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 1 {
            self.weighted = false;
        }
        if id == 2 {
            self.routed = false;
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 3 {
            let limit = if !self.routed || self.weighted {
                552.0
            } else if !self.center() {
                589.0
            } else {
                635.0
            };
            self.x = at.x.clamp(507.0, limit);
        }
        if id == 4 {
            self.guide = span(at.y, 341.0, 396.0);
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        match id {
            0 => {
                let initial = self.post;
                let dest = nearest(at, &self.spots(), 25.0).map_or(0, |n| n as u8 + 1);
                let dock = self.routed
                    && !self.weighted
                    && self.x > 615.0
                    && self.center()
                    && initial == 2;
                self.post = if dest == 3 && !dock { initial } else { dest };
            }
            1 => self.weighted = at.distance(self.carriage()) < 26.0,
            2 => self.routed = at.distance(EYE) < 27.0,
            _ => {}
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 5 {
            self.done = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if !self.done {
            self.gap += (self.lift_force() - self.gap) * (dt * 3.0).min(1.0);
        }
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => f32::from(self.post) / 3.0,
            3 => f32::from(self.done),
            4 => self.x,
            5 => self.guide,
            7 => self.gap,
            8 => f32::from(self.routed),
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 7] {
        [
            f32::from(self.post),
            f32::from(self.weighted),
            f32::from(self.routed),
            self.x,
            self.guide,
            self.gap,
            f32::from(self.done),
        ]
    }
    fn read([post, load, route, x, guide, gap, end]: [f32; 7]) -> Option<Self> {
        let out = Self {
            post: slot(post, 3)?,
            weighted: flag(load)?,
            routed: flag(route)?,
            x,
            guide,
            gap,
            done: flag(end)?,
        };
        ((507.0..=635.0).contains(&x) && unit(guide) && unit(gap) && (!out.done || out.post == 3))
            .then_some(out)
    }
}
