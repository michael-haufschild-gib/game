use super::ice::*;
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const BENCH: [Point; 5] = [
    xy(291., 280.),
    xy(300., 333.),
    xy(308., 382.),
    xy(379., 387.),
    xy(403., 284.),
];
const CHASE: [Point; 5] = [
    xy(515., 274.),
    xy(504., 316.),
    xy(571., 345.),
    xy(506., 382.),
    xy(644., 318.),
];
const PART: [M; 5] = [M::Presence, M::Crossing, M::Loss, M::Furniture, M::Account];
const NOTCHES: [[f32; 3]; 5] = [
    [2., 1., 4.],
    [1., 4., 1.],
    [4., 1., 3.],
    [0., 2., 1.],
    [3., 4., 3.],
];
const PINS: Point = xy(616., 378.);

#[derive(Clone, Default)]
pub(super) struct Forme {
    slots: [u8; 5],
    tissue: bool,
    traverse: f32,
    trial: u8,
    seen: bool,
}
impl Forme {
    fn where_is(&self, i: usize) -> Point {
        self.slots[i]
            .checked_sub(1)
            .map_or(BENCH[i], |n| CHASE[usize::from(n)])
    }
    fn lift_at(&self, socket: usize) -> f32 {
        let Some(i) = self
            .slots
            .iter()
            .position(|slot| usize::from(*slot) == socket + 1)
        else {
            return -4.;
        };
        NOTCHES[i]
            .into_iter()
            .zip(NOTCHES[socket])
            .map(|(a, b)| (a - b).abs())
            .fold(0., f32::max)
            * 2.
    }
    fn mask(&self) -> u8 {
        let high = (0..5).map(|i| self.lift_at(i)).fold(0., f32::max);
        (0..5)
            .filter(|i| (self.lift_at(*i) - high).abs() < 0.5)
            .fold(0, |marks, i| marks | (1 << i))
    }
    fn clear(&self) -> bool {
        self.tissue
            && self.trial == 31
            && self
                .slots
                .iter()
                .enumerate()
                .all(|(i, v)| usize::from(*v) == i + 1)
    }
    fn piece(&self, i: usize, free: bool) -> Prop {
        let loc = self.slots[i];
        let angle = loc
            .checked_sub(1)
            .map_or(0., |s| self.lift_at(usize::from(s)) * 0.024);
        tilted(PART[i], self.where_is(i), angle, loc > 0, free)
    }
}
impl Work<9> for Forme {
    const COUNT: u32 = 14;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.seen;
        Some(match id {
            0..=4 => self.piece(id as usize, free),
            5 => item(
                M::Tissue,
                if self.tissue { PINS } else { xy(405., 342.) },
                self.tissue,
                free,
            ),
            6 => item(
                M::Edge,
                xy(457. + 192. * self.traverse, 247.),
                self.traverse > 0.9,
                free,
            ),
            7 => item(M::Proof, xy(699., 379.), self.clear(), self.clear() && free),
            8..=12 => {
                let i = (id - 8) as usize;
                tilted(
                    M::Eye,
                    CHASE[i],
                    self.lift_at(i),
                    self.slots.contains(&(i as u8 + 1)),
                    false,
                )
            }
            13 => item(M::Eye, PINS, self.tissue, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0..=5 => Handle::Loose,
            6 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        match id {
            0..=4 => self.slots[id as usize] = 0,
            5 => self.tissue = false,
            _ => {}
        }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        if id == 6 {
            let from = self.traverse;
            self.traverse = frac(p.x, 457., 649.);
            if self.tissue && from < 0.91 && self.traverse >= 0.91 {
                self.trial = self.mask();
            }
        }
    }
    fn place(&mut self, id: u32, p: Point) {
        match id {
            0..=4 => {
                let Some(target) = nearest(p, &CHASE, 27.) else { return };
                let slot = target as u8 + 1;
                if !self.slots.contains(&slot) {
                    self.slots[id as usize] = slot;
                }
            }
            5 => self.tissue = p.distance(PINS) < 27.,
            _ => {}
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 7 && self.clear() {
            self.seen = true;
        }
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => self.trial.count_ones() as f32 / 5.,
            2 => self.traverse,
            3 => self.seen.into(),
            4 => self.trial.into(),
            5 => self.mask().into(),
            7 => (0..5).map(|i| self.lift_at(i)).fold(0., f32::max),
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 9] {
        [
            self.slots[0].into(),
            self.slots[1].into(),
            self.slots[2].into(),
            self.slots[3].into(),
            self.slots[4].into(),
            self.tissue.into(),
            self.traverse,
            self.trial.into(),
            self.seen.into(),
        ]
    }
    fn read([a, b, c, d, e, t, traverse, trial, s]: [f32; 9]) -> Option<Self> {
        let slots = [
            slot(a, 5)?,
            slot(b, 5)?,
            slot(c, 5)?,
            slot(d, 5)?,
            slot(e, 5)?,
        ];
        if slots
            .iter()
            .enumerate()
            .any(|(i, v)| *v != 0 && slots[..i].contains(v))
        {
            return None;
        }
        let f = Self {
            slots,
            tissue: flag(t)?,
            traverse,
            trial: slot(trial, 31)?,
            seen: flag(s)?,
        };
        (unit(traverse) && (!f.seen || f.clear())).then_some(f)
    }
}
