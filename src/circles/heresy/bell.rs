use super::folio::*;
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const PAGE: Point = xy(460., 311.);
const AXLES: [Point; 2] = [xy(484., 349.), xy(521., 349.)];
const STOPS: [Point; 2] = [xy(581., 301.), xy(631., 301.)];
const STRIKE: f32 = 0.39;
const EXAMINE: f32 = 0.69;

#[derive(Clone)]
pub(super) struct Model {
    page: bool,
    axle: u8,
    tab: u8,
    lamp: f32,
    spring: f32,
    phase: f32,
    running: bool,
    early: bool,
    late: bool,
    read: bool,
}
impl Default for Model {
    fn default() -> Self {
        Self {
            page: false,
            axle: 0,
            tab: 0,
            lamp: 268.,
            spring: 0.,
            phase: 0.,
            running: false,
            early: false,
            late: false,
            read: false,
        }
    }
}
impl Model {
    fn fittings(&self, id: u32) -> Option<Prop> {
        Some(match id {
            6 => item(M::Stud, PAGE, self.page, false),
            7 | 8 => item(M::Stud, AXLES[(id - 7) as usize], false, false),
            9 | 10 => item(M::Stud, STOPS[(id - 9) as usize], false, false),
            11 => item(
                M::Inspector,
                xy(601., 261. + 22. * f32::from(self.phase >= EXAMINE)),
                self.phase >= EXAMINE,
                false,
            ),
            12 | 13 => item(
                M::Cue,
                xy(if id == 12 { 470. } else { 581. }, 241.),
                if id == 12 { self.early } else { self.late },
                false,
            ),
            14..=16 => return super::survey::board(id - 14, self.read),
            _ => return None,
        })
    }
    fn split(&self) -> f32 {
        // Two tabs stand at different depths immediately ahead of the screen.
        // Their projected ends coincide under the high wick.
        (self.lamp - 268.) * (46. / 107. - 18. / 107.)
    }
    fn pull(&self) -> f32 {
        STRIKE + if self.axle == 2 { 0.10 } else { 0. }
    }
    fn evidence(&self) -> bool {
        self.early && self.late && self.tab == 2 && self.split() > 13. && self.page && self.axle > 0
    }
    fn loose(&self, slot: u8, sockets: &[Point; 2], bench: Point) -> Point {
        slot.checked_sub(1)
            .map_or(bench, |i| sockets[usize::from(i)])
    }
    fn motion(&mut self, dt: f32) {
        let old = self.phase;
        let travel = self.spring.min(dt * 0.71 * (self.spring + 0.08).sqrt());
        self.phase = (self.phase + travel).min(1.);
        self.spring = (self.spring - travel).max(0.);
        if self.page && self.axle > 0 {
            if old < self.pull() && self.phase >= self.pull() && self.tab != 2 {
                self.early = true;
            }
            if old < EXAMINE && self.phase >= EXAMINE && self.tab == 2 {
                self.late = true;
            }
        }
        self.running = self.spring > 0.0001 && self.phase < 1.;
    }
}
impl Work<10> for Model {
    const COUNT: u32 = 17;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read && !self.running;
        Some(match id {
            0 => item(
                M::Cue,
                if self.page { PAGE } else { xy(294., 385.) },
                self.page,
                free,
            ),
            1 => item(
                M::Turner,
                self.loose(self.axle, &AXLES, xy(397., 390.)),
                self.axle > 0,
                free,
            ),
            2 => item(
                M::Tab,
                self.loose(self.tab, &STOPS, xy(548., 402.)),
                self.tab > 0,
                free,
            ),
            3 => item(M::RimLamp, xy(700., self.lamp), true, free),
            4 => item(
                M::Spring,
                xy(305. + 103. * self.spring, 333.),
                self.running,
                free,
            ),
            5 => item(
                M::Cord,
                xy(721., 385.),
                self.evidence(),
                free && self.evidence(),
            ),
            _ => return self.fittings(id),
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0..=2 | 15..=16 => Handle::Loose,
            3 | 4 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        match id {
            0 => self.page = false,
            1 => self.axle = 0,
            2 => self.tab = 0,
            4 => {
                self.phase = 0.;
                self.spring = 0.;
            }
            _ => {}
        }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            3 => self.lamp = p.y.clamp(252., 392.),
            4 => self.spring = fraction(p.x, 305., 408.),
            _ => {}
        }
    }
    fn place(&mut self, id: u32, p: Point) {
        match id {
            0 => self.page = p.distance(PAGE) < 27.,
            1 => self.axle = nearest(p, &AXLES, 24.).map_or(0, |i| i as u8 + 1),
            2 => self.tab = nearest(p, &STOPS, 23.).map_or(0, |i| i as u8 + 1),
            4 => self.running = self.spring > 0.018,
            15..=16 if self.read => super::survey::entrust((id - 14) as u8, p),
            _ => {}
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 5 && self.evidence() {
            self.read = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.running {
            self.motion(dt);
        }
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => 0.5 * (f32::from(self.early) + f32::from(self.late)),
            2 => self.phase,
            3 => self.read.into(),
            4 => self.pull(),
            5 => EXAMINE,
            7 => self.split(),
            8 => self.spring,
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 10] {
        [
            self.page.into(),
            self.axle.into(),
            self.tab.into(),
            self.lamp,
            self.spring,
            self.phase,
            self.running.into(),
            self.early.into(),
            self.late.into(),
            self.read.into(),
        ]
    }
    fn read([p, a, t, lamp, spring, phase, run, e, l, r]: [f32; 10]) -> Option<Self> {
        let s = Self {
            page: flag(p)?,
            axle: slot(a, 2)?,
            tab: slot(t, 2)?,
            lamp,
            spring,
            phase,
            running: flag(run)?,
            early: flag(e)?,
            late: flag(l)?,
            read: flag(r)?,
        };
        ((252.0..=392.).contains(&lamp)
            && unit(spring)
            && unit(phase)
            && spring + phase < 1.001
            && (!s.running || spring > 0.)
            && (!s.read || s.evidence()))
        .then_some(s)
    }
}
