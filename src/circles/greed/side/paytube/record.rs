use super::office::Office;
use super::race::{DRAWER, HOME, JAM, PAID, Piece, REJECT, RETURN, ROLL, Tongue};
use crate::core::checkpoint::{slot, unit};
pub(super) const WIDTH: usize = 28;
fn f(v: bool) -> f32 {
    f32::from(u8::from(v))
}
impl Piece {
    fn read(a: &[f32], i: usize) -> Option<Self> {
        let p = Self {
            state: slot(a[0], PAID)?,
            s: a[1],
            speed: a[2],
            route: slot(a[3], 2)?,
            wood: slot(a[4], 2)?,
        };
        let bounded =
            (0. ..=super::race::RETURN_SPAN).contains(&p.s) && (0. ..=130.).contains(&p.speed);
        let place = match p.state {
            HOME => p == Self::home(),
            ROLL => p.s < p.end() + 0.01 && (p.s < 112.01 || p.route > 0),
            JAM => p.s == 235. && p.route > 0 && p.speed == 0.,
            RETURN => p.route > 0 && p.s <= super::race::RETURN_SPAN,
            DRAWER | PAID => i == 0 && p.route == 1 && p.s == p.end(),
            REJECT => i == 1 && p.route == 2 && p.s == p.end(),
            _ => false,
        };
        (bounded && place).then_some(p)
    }
    fn fields(self) -> [f32; 5] {
        [
            f32::from(self.state),
            self.s,
            self.speed,
            f32::from(self.route),
            f32::from(self.wood),
        ]
    }
}
impl Office {
    pub(super) fn saved(self) -> [f32; WIDTH] {
        let [a, b, c, d, e] = self.rounds[0].fields();
        let [g, h, i, j, k] = self.rounds[1].fields();
        [
            f(self.opened),
            f32::from(self.pad),
            f32::from(self.evidence),
            f(self.account),
            f32::from(self.ending),
            f(self.hood),
            self.flame,
            self.departing,
            f(self.landing),
            self.downstream,
            f(self.lit),
            self.tongue.dip,
            self.tongue.velocity,
            self.wood,
            self.metal,
            a,
            b,
            c,
            d,
            e,
            g,
            h,
            i,
            j,
            k,
            f32::from(self.lamp_bay),
            self.unbuckled,
            self.step_down,
        ]
    }
    pub(super) fn restore(v: [f32; WIDTH], frontier: u32) -> Option<Self> {
        if !v.into_iter().all(f32::is_finite) {
            return None;
        }
        let mut s = Self::new();
        s.opened = slot(v[0], 1)? != 0;
        s.pad = slot(v[1], 3)?;
        s.evidence = slot(v[2], 15)?;
        s.account = slot(v[3], 1)? != 0;
        s.ending = slot(v[4], 2)?;
        s.hood = slot(v[5], 1)? != 0;
        s.flame = v[6];
        s.departing = v[7];
        s.landing = slot(v[8], 1)? != 0;
        s.downstream = v[9];
        s.lit = slot(v[10], 1)? != 0;
        s.tongue = Tongue {
            dip: v[11],
            velocity: v[12],
        };
        s.wood = v[13];
        s.metal = v[14];
        s.lamp_bay = slot(v[25], 3)?;
        s.unbuckled = v[26];
        s.step_down = v[27];
        s.rounds = [Piece::read(&v[15..20], 0)?, Piece::read(&v[20..25], 1)?];
        (s.valid(frontier)).then_some(s)
    }
    fn valid(self, frontier: u32) -> bool {
        if !self.opened {
            return self.saved() == Self::new().saved();
        }
        if frontier < 26 || self.rounds.iter().filter(|r| r.running()).count() > 1 {
            return false;
        }
        let ranges = [
            self.flame,
            self.departing,
            self.downstream,
            self.tongue.dip,
            self.wood,
            self.metal,
            self.unbuckled,
            self.step_down,
        ]
        .into_iter()
        .all(unit)
            && self.tongue.velocity.abs() < 13.;
        ranges && self.accounts() && self.stair(frontier)
    }
    fn accounts(self) -> bool {
        let money = (self.rounds[0].state == PAID) == (self.ending == 1);
        let proved = !self.account || self.evidence & 3 == 3;
        let wardrobe = self.account
            || (self.unbuckled == 0. && self.flame == 1. && self.lamp_bay == 0 && !self.hood);
        let resolved = self.account || self.ending == 0;
        let candle = self.ending != 2 || (self.hood && self.flame > 0.45);
        money && proved && wardrobe && resolved && candle
    }
    fn stair(self, frontier: u32) -> bool {
        let travelled = self.ending > 0 || self.departing == 0.;
        let reached = !self.landing || (self.ending > 0 && frontier >= 29 && self.departing == 1.);
        let lit = !self.lit || self.landing;
        let descended = self.lit || self.step_down == 0.;
        let turned = self.downstream == 0. || (self.landing && self.ending == 2);
        travelled && reached && lit && descended && turned
    }
    pub(super) fn field(self, i: usize) -> f32 {
        match i {
            0..15 => self.saved()[i],
            15 => self.count as f32,
            16 => f32::from(self.event.voice),
            17 => self.event.force,
            18 => self.event.at,
            20..=25 => {
                let n = (i - 20) / 3;
                let p = self.rounds[n];
                let at = p.location(n);
                [at.x, at.y, f32::from(p.state)][(i - 20) % 3]
            }
            26 => f(self.occupied()),
            27 => f32::from(self.lamp_bay),
            28 => self.unbuckled,
            29 => self.step_down,
            31 => f(self.moving()),
            32 => self.reject,
            33 => super::fittings::belt(self).x,
            34 => super::fittings::belt(self).y,
            _ => 0.,
        }
    }
}
