//! A folded sight carries the view from two different depths to Mara's brow.
mod optics;
use super::folio::*;
use crate::core::checkpoint::unit;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use optics::{Image, RING, WEAR, images, surface};
use std::borrow::Cow;

const CENTRE: f32 = 439.;
const GUIDE: [f32; 2] = [349., 383.];

#[derive(Clone)]
pub(super) struct Water {
    tap: f32,
    drain: f32,
    level: f32,
    eye: f32,
    rows: [f32; 2],
    mark: bool,
    read: bool,
    image: [Image; 2],
    witness: [Image; 2],
}
impl Default for Water {
    fn default() -> Self {
        Self {
            tap: 0.,
            drain: 0.,
            level: 0.11,
            eye: 459.,
            rows: [317., 407.],
            mark: false,
            read: false,
            image: images(0.11, 459.),
            witness: images(RING, WEAR),
        }
    }
}
impl Water {
    fn strip(&self, i: usize) -> Prop {
        item(
            M::Strip,
            xy(567. + 71. * i as f32, self.rows[i]),
            (self.rows[i] - GUIDE[i]).abs() < 4.5,
            !self.read,
        )
    }
    fn observed(&self) -> bool {
        (self.level - RING).abs() < 0.045 && self.image.iter().zip(self.witness)
            .all(|(current,worn)| (current.surface_x - worn.surface_x).abs() < 1.8)
    }
    fn dry(&self) -> bool {
        self.image.iter().all(|i| i.lift == 0.)
    }
    fn recovered(&self) -> bool {
        self.mark
            && self
                .rows
                .iter()
                .zip(GUIDE)
                .all(|(y, rule)| (*y - rule).abs() < 4.5)
    }
}
impl Work<8> for Water {
    const COUNT: u32 = 11;
    fn item(&self, id: u32) -> Option<Prop> {
        let filed = self.read || self.recovered() && self.dry();
        Some(match id {
            0 => item(
                M::Tap,
                xy(300. + 58. * self.tap, 256.),
                self.tap > 0.05,
                true,
            ),
            1 => item(
                M::Cock,
                xy(338., 390. - 54. * self.drain),
                self.drain > 0.05,
                true,
            ),
            2 => item(M::Slit, xy(self.eye, 253.), self.observed(), true),
            3 | 4 => self.strip((id - 3) as usize),
            5 => item(M::Guide, xy(692.,365.), filed, filed),
            6 => item(
                M::Jar,
                xy(CENTRE, surface(self.level)),
                self.observed(),
                false,
            ),
            7 => item(M::Stud, xy(CENTRE, surface(RING)), self.mark, false),
            8 | 9 => {
                let n = (id - 8) as usize;
                item(
                    M::Stud,
                    xy(567. + 71. * n as f32, GUIDE[n]),
                    self.mark,
                    false,
                )
            }
            10 => Prop::material(543, xy(393., 346.), self.observed(), true),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        if id < 5 { Handle::Rail } else { Handle::Touch }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            0 => self.tap = fraction(p.x, 300., 358.),
            1 => self.drain = fraction(p.y, 390., 336.),
            2 => {
                self.eye = p.x.clamp(408., 558.);
                self.image = images(self.level, self.eye);
            }
            3 | 4 => self.rows[(id - 3) as usize] = p.y.clamp(306., 409.),
            _ => {}
        }
    }
    fn advance(&mut self, dt: f32) {
        let in_rate = 0.56 * self.tap * (1. - self.level).sqrt();
        let out_rate = 0.79 * self.drain * self.level.sqrt();
        let level = (self.level + dt * (in_rate - out_rate)).clamp(0., 1.);
        if level != self.level {
            self.level = level;
            self.image = images(level, self.eye);
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 10 && self.observed() {
            self.mark = true;
        }
        if id == 5 && self.recovered() && self.dry() {
            self.read = true;
        }
    }
    fn committed<'a>(&self, before: &'a Self) -> Cow<'a, Self> {
        if self.level == before.level {
            return Cow::Borrowed(before);
        }
        let mut live = before.clone();
        live.level = self.level;
        live.image = images(live.level, live.eye);
        Cow::Owned(live)
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => 0.6 * f32::from(self.mark) + 0.4 * f32::from(self.recovered()),
            1 => self.level,
            2 => self.tap,
            3 => self.read.into(),
            4 => self.image[0].lift,
            5 => self.witness[0].lift,
            6 => self.tap * (1. - self.level).sqrt(),
            7 => self.mark.into(),
            8 => self.drain,
            9 => self.image[0].surface_x,
            10 => self.image[0].apparent_y,
            11 => self.image[1].surface_x,
            12 => self.image[1].apparent_y,
            13 => self.witness[0].surface_x,
            14 => self.witness[0].apparent_y,
            15 => self.witness[1].surface_x,
            16 => self.witness[1].apparent_y,
            17 => 0.79 * self.drain * self.level.sqrt(),
            18 => self.dry().into(),
            19 => self.observed().into(),
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 8] {
        [
            self.tap,
            self.drain,
            self.level,
            self.eye,
            self.rows[0],
            self.rows[1],
            self.mark.into(),
            self.read.into(),
        ]
    }
    fn read([tap, drain, level, eye, a, b, m, r]: [f32; 8]) -> Option<Self> {
        let s = Self {
            tap,
            drain,
            level,
            eye,
            rows: [a, b],
            mark: flag(m)?,
            read: flag(r)?,
            image: images(level, eye),
            witness: images(RING, WEAR),
        };
        ([tap, drain, level].into_iter().all(unit)
            && (408.0..=558.).contains(&eye)
            && [a, b].iter().all(|x| (306.0..=409.).contains(x))
            && (!s.read || s.recovered()))
        .then_some(s)
    }
}
