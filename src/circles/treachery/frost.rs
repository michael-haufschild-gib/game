use super::ice::*;
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

const LENS: [Point; 5] = [
    xy(377., 306.),
    xy(421., 301.),
    xy(469., 289.),
    xy(521., 280.),
    xy(577., 276.),
];
const CLIP: Point = xy(480., 347.);
const PIN: Point = xy(597., 319.);

#[derive(Clone)]
pub(super) struct Frost {
    lamp: f32,
    iris: f32,
    strip: bool,
    heat: [f32; 5],
    rime: [f32; 5],
    traced: u8,
    bell: f32,
    read: bool,
}
impl Default for Frost {
    fn default() -> Self {
        Self {
            lamp: 308.,
            iris: 0.95,
            strip: false,
            heat: [0.; 5],
            rime: [1.; 5],
            traced: 0,
            bell: 0.,
            read: false,
        }
    }
}
impl Frost {
    fn flux(&self, i: usize) -> f32 {
        // Spreading the same wick over a wider opening dilutes irradiance.
        let band = 18. + 51. * self.iris;
        let d = (LENS[i].x - self.lamp) / band;
        (-(d * d)).exp() * 32. / band
    }
    fn traces(&self) -> u32 {
        self.traced.count_ones()
    }
    fn exposed(&self) -> bool {
        self.strip && self.traced == 7 && self.rime[4] < 0.31
    }
    fn trace(&mut self, i: usize) {
        if !self.strip || self.rime[i] > 0.29 || self.bell.sin().abs() < 0.26 {
            return;
        }
        if let Some(n) = [1, 2, 3].iter().position(|j| *j == i) {
            self.traced |= 1 << n;
        }
    }
    fn glass(&self, i: usize) -> Prop {
        tilted(M::Pane, LENS[i], self.rime[i], self.heat[i] > 0.40, false)
    }
}
impl Work<16> for Frost {
    const COUNT: u32 = 11;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        Some(match id {
            0 => item(M::Lamp, xy(self.lamp, 362.), true, free),
            1 => item(
                M::Iris,
                xy(290. + 64. * self.iris, 280.),
                self.iris < 0.55,
                free,
            ),
            2 => item(
                M::Strip,
                if self.strip { CLIP } else { xy(321., 403.) },
                self.strip,
                free,
            ),
            3 => item(M::Pin, PIN, self.exposed(), self.exposed() && free),
            4 => item(M::Eye, CLIP, self.strip, false),
            5 => tilted(
                M::Pendulum,
                xy(651. + 24. * self.bell.sin(), 313.),
                self.bell.sin() * 0.18,
                true,
                false,
            ),
            6..=10 => self.glass((id - 6) as usize),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 1 => Handle::Rail,
            2 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            0 => self.lamp = p.x.clamp(284., 657.),
            1 => self.iris = frac(p.x, 290., 354.),
            _ => {}
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 2 {
            self.strip = false;
        }
    }
    fn place(&mut self, id: u32, p: Point) {
        if id == 2 {
            self.strip = p.distance(CLIP) < 27.;
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 3 && self.exposed() {
            self.read = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.read {
            return;
        }
        self.bell = (self.bell + dt * 1.79) % std::f32::consts::TAU;
        let old = self.heat;
        for i in 0_usize..5 {
            let conduction = old[i.saturating_sub(1)] + old[(i + 1).min(4)] - 2. * old[i];
            let d = self.flux(i) * (1. - old[i]) - 0.65 * old[i] + 0.09 * conduction;
            self.heat[i] = (old[i] + dt * d).clamp(0., 1.);
            let thaw = (self.heat[i] - 0.43).max(0.) * 2.5;
            let frost = (0.25 - self.heat[i]).max(0.) * 0.23;
            self.rime[i] = (self.rime[i] + dt * (frost - thaw)).clamp(0., 1.);
            self.trace(i);
        }
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => self.traces() as f32 / 3.,
            2 => self.iris,
            3 => self.read.into(),
            4 => self.traced.into(),
            5 => self.bell.sin(),
            7 => 1. - self.rime[4],
            8 => self.strip.into(),
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 16] {
        let mut a = [0.; 16];
        a[..6].copy_from_slice(&[
            self.lamp,
            self.iris,
            self.strip.into(),
            self.traced.into(),
            self.bell,
            self.read.into(),
        ]);
        a[6..11].copy_from_slice(&self.heat);
        a[11..].copy_from_slice(&self.rime);
        a
    }
    fn read(a: [f32; 16]) -> Option<Self> {
        let m = Self {
            lamp: a[0],
            iris: a[1],
            strip: flag(a[2])?,
            traced: slot(a[3], 7)?,
            bell: a[4],
            read: flag(a[5])?,
            heat: a[6..11].try_into().ok()?,
            rime: a[11..].try_into().ok()?,
        };
        ((284.0..=657.).contains(&m.lamp)
            && unit(m.iris)
            && (0.0..=std::f32::consts::TAU).contains(&m.bell)
            && a[6..].iter().all(|v| unit(*v))
            && (!m.read || m.exposed()))
        .then_some(m)
    }
}
