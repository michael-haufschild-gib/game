//! With the square end braced, the far pocket lifts the printing frame around
//! its real hinge. Both header and drains return water to the same circuit.
mod flows;
use super::ice::*;
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const SUPPORT: [Point; 2] = [xy(455., 365.), xy(587., 365.)];
const WELLS: [f32; 2] = [423., 633.];
const HINGE: Point = xy(455., 357.);

#[derive(Clone)]
pub(super) struct Frame {
    window: f32,
    batten: u8,
    spout: f32,
    opening: f32,
    fill: [f32; 2],
    tilt: f32,
    speed: f32,
    marks: u8,
    read: bool,
}
impl Default for Frame {
    fn default() -> Self {
        Self {
            window: 462.,
            batten: 0,
            spout: 515.,
            opening: 0.,
            fill: [0.; 2],
            tilt: 0.,
            speed: 0.,
            marks: 0,
            read: false,
        }
    }
}
impl Frame {
    fn header(&self) -> f32 {
        (1. - self.fill[0] - self.fill[1]).max(0.)
    }
    fn false_pin(&self) -> f32 {
        579. + (self.window - 480.) * 0.42
    }
    fn lip(&self) -> Point {
        arm(HINGE, 132., -self.tilt)
    }
    fn clear(&self) -> bool {
        self.batten == 1 && self.marks == 3 && self.tilt > 0.97
    }
    fn observation(&mut self) {
        if self.window <= 385. {
            self.marks |= 1;
        }
        if self.window >= 566. {
            self.marks |= 2;
        }
    }
}
impl Work<10> for Frame {
    const COUNT: u32 = 10;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        Some(match id {
            0 => item(M::Window, xy(self.window, 259.), true, free),
            1 => {
                let at = self
                    .batten
                    .checked_sub(1)
                    .map_or(xy(301., 397.), |i| SUPPORT[usize::from(i)]);
                item(M::Batten, at, self.batten > 0, free)
            }
            2 => item(M::Spout, xy(self.spout, 292.), true, free),
            3 => item(
                M::Gutter,
                xy(701., 381. - 57. * self.opening),
                self.opening > 0.03,
                free,
            ),
            4 => tilted(
                M::Frame,
                self.lip(),
                -self.tilt,
                self.clear(),
                free && self.clear(),
            ),
            5 | 6 => item(M::Eye, SUPPORT[(id - 5) as usize], false, false),
            7 | 8 => {
                let i = (id - 7) as usize;
                item(
                    M::Cistern,
                    xy(WELLS[i], 404. - 57. * self.fill[i]),
                    self.fill[i] > 0.05,
                    false,
                )
            }
            9 => item(M::Pin, xy(self.false_pin(), 331.), true, false),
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
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            0 => {
                self.window = p.x.clamp(335., 626.);
                self.observation();
            }
            2 => self.spout = p.x.clamp(375., 678.),
            3 => self.opening = frac(p.y, 381., 324.),
            _ => {}
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 1 {
            self.batten = 0;
        }
    }
    fn place(&mut self, id: u32, p: Point) {
        if id == 1 {
            self.batten = nearest(p, &SUPPORT, 28.).map_or(0, |i| i as u8 + 1);
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 4 && self.clear() {
            self.read = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.read {
            return;
        }
        let flow = self.hydraulics();
        for (i, level) in self.fill.iter_mut().enumerate() {
            *level = (*level + dt * (flow.intake[i] - flow.drain[i])).clamp(0., 1.);
        }
        let leverage = match self.batten {
            1 => 1.42,
            2 => -0.58,
            _ => 0.26,
        };
        let aim = ((self.fill[1] - self.fill[0]) * leverage).clamp(-0.24, 1.14);
        self.speed += dt * (13. * (aim - self.tilt) - 6.2 * self.speed);
        self.tilt = (self.tilt + dt * self.speed).clamp(-0.28, 1.16);
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => self.tilt.max(0.) / 1.16,
            1 => self.fill[1],
            2 => self.tilt,
            3 => self.read.into(),
            4 => self.false_pin(),
            5 => HINGE.x,
            6 => self.hydraulics().supply,
            7 => self.fill[0],
            8 => self.header(),
            9 | 10 => self.hydraulics().intake[(f - 9) as usize],
            11 | 12 => self.hydraulics().drain[(f - 11) as usize],
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 10] {
        [
            self.window,
            self.batten.into(),
            self.spout,
            self.opening,
            self.fill[0],
            self.fill[1],
            self.tilt,
            self.speed,
            self.marks.into(),
            self.read.into(),
        ]
    }
    fn read([window, b, spout, opening, l, r, tilt, speed, m, end]: [f32; 10]) -> Option<Self> {
        let s = Self {
            window,
            batten: slot(b, 2)?,
            spout,
            opening,
            fill: [l, r],
            tilt,
            speed,
            marks: slot(m, 3)?,
            read: flag(end)?,
        };
        ((335.0..=626.).contains(&window)
            && (375.0..=678.).contains(&spout)
            && [opening, l, r].into_iter().all(unit)
            && l + r < 1.001
            && (-0.28..=1.16).contains(&tilt)
            && (-3.0..=3.).contains(&speed)
            && (!s.read || s.clear()))
        .then_some(s)
    }
}
