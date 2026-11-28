use super::hardware::{Piece::*, flag, p, span};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const FEET: [Point; 2] = [p(493.0, 406.0), p(537.0, 406.0)];
const TARGET: f32 = 648.0;

#[derive(Clone)]
pub(super) struct Branches {
    root: u8,
    preview: Option<f32>,
    arm: f32,
    light: f32,
    swing: f32,
    found: bool,
}
impl Default for Branches {
    fn default() -> Self {
        Self {
            root: 1,
            preview: None,
            arm: 0.12,
            light: 333.0,
            swing: 0.32,
            found: false,
        }
    }
}

impl Branches {
    fn base(&self) -> Point {
        if let Some(x) = self.preview {
            return p(x, 406.0);
        }
        self.root
            .checked_sub(1)
            .map_or(p(421.0, 405.0), |i| FEET[usize::from(i)])
    }
    fn fingertips(&self) -> [Point; 3] {
        let x = self.base().x;
        [
            p(x - 46.0, 303.0),
            p(x + 17.0, 314.0),
            p(x + 43.0 + 18.0 * self.swing, 326.0 + 46.0 * self.swing),
        ]
    }
    fn shadow(&self) -> Point {
        let hand = self.fingertips()[2];
        p(
            self.light + (hand.x - self.light) * 1.38,
            374.0 + (hand.y - 374.0) * 1.38,
        )
    }
    fn ready(&self) -> bool {
        let shadow = self.shadow();
        self.root == 2
            && self.swing.abs() < 0.055
            && (shadow.x - TARGET).abs() < 8.0
            && (shadow.y - 308.0).abs() < 6.0
    }
}

impl Work<5> for Branches {
    const COUNT: u32 = 9;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.found;
        let x = self.base().x;
        let mut tree = Tree.at(self.base(), self.root == 2, free);
        tree.angle = self.swing;
        Some(match id {
            0 => tree,
            1 => Pig.at(p(x - 12.0 - 59.0 * self.arm, 360.0), false, free),
            2 => Lamp.at(p(self.light, 374.0), false, free),
            3 => Hawse.at(p(TARGET, 339.0), self.ready(), free && self.ready()),
            4 | 5 => Mortise.at(FEET[(id - 4) as usize], false, false),
            6..=8 => Cast.at(self.fingertips()[(id - 6) as usize], false, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0..=2 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 0 {
            self.preview = Some(self.base().x);
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.preview = Some(at.x.clamp(419.0, 554.0));
        }
        if id == 1 {
            self.arm = span(self.base().x - 12.0 - at.x, 0.0, 59.0);
        }
        if id == 2 {
            self.light = at.x.clamp(306.0, 475.0);
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.preview = None;
            self.root = nearest(at, &FEET, 27.0).map_or(0, |i| i as u8 + 1);
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 3 {
            self.found = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.found {
            return;
        }
        let torque = 0.47 - 0.64 * self.arm;
        self.swing += (torque - self.swing) * (dt * 2.8).min(1.0);
    }
    fn meter(&self, field: u32) -> f32 {
        let ray = self.shadow();
        match field {
            0 => (1.0 - (ray.x - TARGET).abs() / 95.0).clamp(0.0, 1.0),
            3 => f32::from(self.found),
            4 => ray.x,
            5 => TARGET,
            7 => ray.y,
            8 => self.swing,
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 5] {
        [
            f32::from(self.root),
            self.arm,
            self.light,
            self.swing,
            f32::from(self.found),
        ]
    }
    fn read([root, arm, light, swing, end]: [f32; 5]) -> Option<Self> {
        let out = Self {
            root: slot(root, 2)?,
            preview: None,
            arm,
            light,
            swing,
            found: flag(end)?,
        };
        (unit(arm)
            && (306.0..=475.0).contains(&light)
            && (-0.18..=0.48).contains(&swing)
            && (!out.found || out.ready()))
        .then_some(out)
    }
}
