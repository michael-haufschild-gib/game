use super::stock::{Stock::*, flag, p, span};
use crate::{
    core::checkpoint::{slot, unit},
    core::machine::{Handle, Work},
    core::props::{Point, Prop},
};
const TEAR: Point = p(541., 346.);
const DESKS: [Point; 2] = [p(578., 388.), p(659., 388.)];
#[derive(Clone)]
pub(super) struct OwnHand {
    scrap: u8,
    seen: u8,
    light: f32,
    fold: f32,
    pencil: f32,
    from: f32,
    rubs: u8,
    boards: u8,
    read: bool,
}
impl Default for OwnHand {
    fn default() -> Self {
        Self {
            scrap: 0,
            seen: 0,
            light: 307.,
            fold: 0.08,
            pencil: 429.,
            from: 429.,
            rubs: 0,
            boards: 0,
            read: false,
        }
    }
}
impl OwnHand {
    fn grazing(&self, desk: Point) -> f32 {
        let reach = desk.x - self.light;
        if reach < 15. {
            return 0.;
        }
        (1. - ((406. - desk.y) / reach - 0.30).abs() / 0.15).clamp(0., 1.)
    }
    fn scribble(&mut self) {
        if self.scrap != 3 || self.seen != 7 || self.grazing(TEAR) < 0.65 {
            return;
        }
        if (self.from - self.pencil).abs() < 102. {
            return;
        }
        if self.fold < 0.26 {
            self.rubs |= 1;
        }
        if self.fold > 0.74 {
            self.rubs |= 2;
        }
    }
    fn ready(&self) -> bool {
        self.rubs == 3 && self.boards == 3 && self.grazing(DESKS[1]) > 0.72
    }
    fn board(&self, n: usize) -> Point {
        if self.boards & (1 << n) != 0 {
            DESKS[n]
        } else {
            p(366. + 52. * n as f32, 404.)
        }
    }
}
impl Work<8> for OwnHand {
    const COUNT: u32 = 12;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        Some(match id {
            0..=2 => {
                let match_here = self.scrap == id as u8 + 1;
                Scrap.at(
                    if match_here {
                        TEAR
                    } else {
                        p(365. + 58. * id as f32, 337.)
                    },
                    match_here,
                    free,
                )
            }
            3 => RakingLamp.at(p(self.light, 406.), false, free),
            4 => Fold.at(
                p(486. + 70. * self.fold, 374.),
                self.fold > 0.74,
                free && self.scrap == 3,
            ),
            5 => Graphite.at(p(self.pencil, 362.), false, free && self.scrap == 3),
            6 | 7 => {
                let n = (id - 6) as usize;
                let available = !crate::circles::violence::ends::bench_lacks_pair();
                let mut board = Board.at(
                    self.board(n),
                    self.boards & (1 << n) != 0,
                    available && free && self.rubs == 3,
                );
                board.visible = available;
                board
            }
            8 => PressProof.at(p(680., 366.), self.ready(), free && self.ready()),
            9 => Fibre.at(TEAR, false, false),
            10 | 11 => RegisterPin.at(DESKS[(id - 10) as usize], false, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0..=2 | 6 | 7 => Handle::Loose,
            3..=5 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id < 3 && self.scrap == id as u8 + 1 {
            self.scrap = 0;
        }
        if id == 5 {
            self.from = self.pencil;
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id < 3 && at.distance(TEAR) < 30. {
            self.scrap = id as u8 + 1;
            self.seen |= 1 << id;
        }
        if (6..=7).contains(&id) {
            let n = (id - 6) as usize;
            let bit = 1 << n;
            if at.distance(DESKS[n]) < 28. {
                self.boards |= bit;
            } else {
                self.boards &= !bit;
            }
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            3 => self.light = at.x.clamp(307., 633.),
            4 => self.fold = span(at.x, 486., 556.),
            5 => {
                self.pencil = at.x.clamp(426., 563.);
                self.scribble();
            }
            _ => {}
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 8 {
            self.read = true;
        }
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => self.rubs.count_ones() as f32 * 0.5,
            3 => f32::from(self.read),
            4 => self.grazing(TEAR),
            5 => self.grazing(DESKS[1]),
            7 => f32::from(self.scrap),
            8 => self.fold,
            9 => f32::from(self.seen),
            10 => f32::from(self.rubs),
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 8] {
        [
            f32::from(self.scrap),
            f32::from(self.seen),
            self.light,
            self.fold,
            self.pencil,
            f32::from(self.rubs),
            f32::from(self.boards),
            f32::from(self.read),
        ]
    }
    fn read([scrap, seen, light, fold, pencil, rubs, boards, end]: [f32; 8]) -> Option<Self> {
        let out = Self {
            scrap: slot(scrap, 3)?,
            seen: slot(seen, 7)?,
            light,
            fold,
            pencil,
            from: pencil,
            rubs: slot(rubs, 3)?,
            boards: slot(boards, 3)?,
            read: flag(end)?,
        };
        ((307.0..=633.).contains(&light)
            && unit(fold)
            && (426.0..=563.).contains(&pencil)
            && (out.rubs == 0 || out.seen == 7)
            && (out.boards == 0 || out.rubs == 3)
            && (!out.read || out.ready()))
        .then_some(out)
    }
}
