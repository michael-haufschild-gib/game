use super::stock::{Stock::*, flag, p, span};
use crate::{
    core::checkpoint::unit,
    core::machine::{Handle, Work},
    core::props::{Point, Prop},
};
const HOOKS: [f32; 3] = [454., 526., 596.];
#[derive(Clone)]
pub(super) struct Folds {
    bend: [f32; 2],
    tail: f32,
    cord: [f32; 3],
    opened: bool,
}
impl Default for Folds {
    fn default() -> Self {
        Self {
            bend: [0.23, 0.24],
            tail: 0.13,
            cord: [432., 550., 574.],
            opened: false,
        }
    }
}
impl Folds {
    fn holes(&self) -> [f32; 3] {
        let [a, b] = self.bend;
        [
            438. + 22. * a,
            502. + 22. * a + 30. * b,
            553. + 19. * a + 20. * b + 28. * self.tail,
        ]
    }
    fn pierced_at(&self, n: usize) -> Point {
        let bends = self.bend.map(|v| 333.0 + 58.0 * v);
        let creases = [
            p(425.0, 369.0),
            p(463.0, bends[0]),
            p(541.0, bends[1]),
            p(589.0 + 64.0 * self.tail, 372.0),
        ];
        let (left, right) = (creases[n], creases[n + 1]);
        let x = self.holes()[n];
        let along = (x - left.x) / (right.x - left.x);
        p(x, left.y + (right.y - left.y) * along)
    }
    fn fits(&self, n: usize) -> bool {
        (self.holes()[n] - self.cord[n]).abs() < 5.5 && (self.cord[n] - HOOKS[n]).abs() < 4.5
    }
    fn register(&self) -> bool {
        self.bend[0] > 0.60 && self.bend[1] < 0.42 && (0..3).all(|n| self.fits(n))
    }
}
impl Work<7> for Folds {
    const COUNT: u32 = 11;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.opened;
        Some(match id {
            0 | 1 => {
                let i = id as usize;
                Fold.at(
                    p(463. + 78. * id as f32, 333. + 58. * self.bend[i]),
                    false,
                    free,
                )
            }
            2 => PaperTail.at(p(589. + 64. * self.tail, 387.), self.register(), free),
            3..=5 => {
                let n = (id - 3) as usize;
                Plumb.at(p(self.cord[n], 356.), self.fits(n), free)
            }
            6 => Stick.at(p(658., 371.), self.register(), self.register() && free),
            7..=9 => {
                let n = (id - 7) as usize;
                RegisterPin.at(self.pierced_at(n), self.fits(n), false)
            }
            10 => Impression.at(p(533., 403.), self.opened, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        if id < 6 { Handle::Rail } else { Handle::Touch }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            0 | 1 => self.bend[id as usize] = span(at.y, 333., 391.),
            2 => self.tail = span(at.x, 589., 653.),
            3..=5 => {
                let n = (id - 3) as usize;
                self.cord[n] = at.x.clamp(HOOKS[n] - 27., HOOKS[n] + 27.);
            }
            _ => {}
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 6 {
            self.opened = true;
        }
    }
    fn meter(&self, field: u32) -> f32 {
        let holes = self.holes();
        match field {
            0 => (0..3).filter(|&n| self.fits(n)).count() as f32 / 3.,
            3 => f32::from(self.opened),
            4 => holes[0],
            5 => holes[1],
            7 => self.bend[0],
            8 => self.bend[1],
            9 => holes[2],
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 7] {
        [
            self.bend[0],
            self.bend[1],
            self.tail,
            self.cord[0],
            self.cord[1],
            self.cord[2],
            f32::from(self.opened),
        ]
    }
    fn read([a, b, tail, c, d, e, end]: [f32; 7]) -> Option<Self> {
        let out = Self {
            bend: [a, b],
            tail,
            cord: [c, d, e],
            opened: flag(end)?,
        };
        let onrail = out
            .cord
            .iter()
            .zip(HOOKS)
            .all(|(x, h)| (x - h).abs() <= 27.);
        ([a, b, tail].into_iter().all(unit) && onrail && (!out.opened || out.register()))
            .then_some(out)
    }
}
