use crate::core::props::Point;

pub(super) const HOUSES: [f32; 2] = [868., 86.];
pub(super) const HANDS: [f32; 2] = [53. * 960. + 895., 54. * 960. + 61.];
pub(super) const AT_PRESS: [f32; 2] = [54. * 960. + 731., 54. * 960. + 920.];
pub(super) const HALVES: [f32; 2] = [781., 855.];
pub(super) const SHIFTS: [f32; 2] = [-17., 15.];
pub(super) const ROWS: [f32; 2] = [349., 383.];

#[derive(Clone, Copy)]
pub(super) struct Street {
    pub(super) fold: [f32; 2],
    pub(super) marks: u8,
    pub(super) walks: [f32; 2],
    pub(super) paired: bool,
    pub(super) support: f32,
    pub(super) peel: f32,
    pub(super) buckle: f32,
    pub(super) offset: [f32; 2],
    pub(super) joined: bool,
    pub(super) route: u8,
    pub(super) carried: bool,
    pub(super) outward: u8,
    pub(super) posts: u8,
    pub(super) day: u8,
    pub(super) clipped: bool,
    pub(super) resolved: bool,
    pub(super) bales: f32,
    pub(super) certificates: bool,
    pub(super) lines: u8,
    pub(super) cells: [u8; 2],
    pub(super) trial: u8,
    pub(super) sealed: bool,
    pub(super) failure: u8,
    pub(super) wrong_day: u8,
    pub(super) event: u8,
    pub(super) revision: u32,
}
impl Street {
    pub(super) const fn new() -> Self {
        Self {
            fold: [0., 1.],
            marks: 0,
            walks: [0.; 2],
            paired: false,
            support: 757.,
            peel: 0.,
            buckle: 0.,
            offset: [0.; 2],
            joined: false,
            route: 0,
            carried: false,
            outward: 0,
            posts: 0,
            day: 1,
            clipped: false,
            resolved: false,
            bales: 0.,
            certificates: false,
            lines: 0,
            cells: [0; 2],
            trial: 0,
            sealed: false,
            failure: 0,
            wrong_day: 0,
            event: 0,
            revision: 0,
        }
    }
    pub(super) fn knock(&mut self, i: usize, p: Point) {
        let window = super::fittings::mark_at(i);
        if p.distance(window) > 14. {
            return;
        }
        if self.exposure(i) > 0.83 {
            self.marks |= 1 << i;
            self.say(1);
        } else {
            self.failure = 1;
        }
    }
    pub(super) fn exposure(self, i: usize) -> f32 {
        if i == 0 {
            self.fold[0]
        } else {
            1. - self.fold[1]
        }
    }
    pub(super) fn ready_at_bench(self) -> bool {
        self.paired && self.marks == 3 && self.walks.iter().all(|x| *x >= 0.999)
    }
    pub(super) fn press_x(self, i: usize) -> f32 {
        HALVES[i] + self.offset[i]
    }
    pub(super) fn hand_x(self, i: usize) -> f32 {
        HANDS[i] + (AT_PRESS[i] - HANDS[i]) * self.walks[i]
    }
    pub(super) fn peel_to(&mut self, q: f32) {
        if self.peel >= 1. || !self.ready_at_bench() {
            return;
        }
        let q = q.clamp(0., 1.);
        let reach = (self.support - (791. + 19. * q)).abs();
        if reach <= 16. {
            self.peel = q;
        } else {
            self.buckle = (q - self.peel).abs().min(1.);
            self.failure = 2;
        }
    }
    pub(super) fn align(&mut self) {
        if self.peel < 1. {
            return;
        }
        let serrations = self
            .offset
            .into_iter()
            .zip(SHIFTS)
            .all(|(x, target)| (x - target).abs() < 2.5);
        if serrations {
            self.joined = true;
            self.say(3);
        } else {
            self.failure = 3;
        }
    }
    pub(super) fn say(&mut self, e: u8) {
        self.failure = 0;
        self.event = e;
        self.revision = self.revision.wrapping_add(1);
    }
    pub(super) fn issue(&mut self, route: u8) {
        if !self.joined || self.resolved || self.posts > 0 || self.carried || self.clipped {
            return;
        }
        self.route = route;
        self.clipped = false;
        self.outward = 0;
        self.carried = false;
        self.say(4);
    }
    pub(super) fn post(&mut self, i: usize) {
        if self.route != 1 || !self.carried || self.posts & (1 << i) != 0 {
            return;
        }
        if usize::from(self.outward) != i {
            self.failure = 7;
            return;
        }
        self.outward = (1 - i) as u8;
        self.posts |= 1 << i;
        self.say(5);
        self.resolved = self.posts == 3;
        if self.resolved {
            self.carried = false;
        }
    }
    pub(super) fn publish(&mut self) {
        if self.route != 2 || !self.clipped {
            return;
        }
        if self.day != 4 {
            self.wrong_day = self.day;
            self.failure = 4;
            return;
        }
        self.resolved = true;
        self.say(6);
    }
    pub(super) fn step(&mut self, dt: f32) {
        let returning = self.route == 1 && (self.carried || self.posts != 0);
        for i in 0..2 {
            if self.marks & (1 << i) == 0 {
                continue;
            }
            let stride = dt * [92., 76.][i] / (AT_PRESS[i] - HANDS[i]);
            self.walks[i] =
                (self.walks[i] + if returning { -stride } else { stride }).clamp(0., 1.);
        }
        self.buckle = (self.buckle - dt * 1.5).max(0.);
        if returning || self.resolved {
            self.bales = (self.bales + dt * 0.27).min(1.);
        }
    }
}
