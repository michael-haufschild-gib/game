use super::material::{Fitting::*, flag, span, xy};
use crate::core::checkpoint::unit;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

const TOTAL: f32 = 1.30;

#[derive(Clone)]
pub(super) struct Gate {
    feeder: f32,
    pipe: f32,
    swing: f32,
    volume: f32,
    crossing: f32,
    witnessed: bool,
}

impl Default for Gate {
    fn default() -> Self {
        Self {
            feeder: 0.0,
            pipe: 0.0,
            swing: 0.0,
            volume: 1.16,
            crossing: 0.0,
            witnessed: false,
        }
    }
}

impl Gate {
    fn depth_b(&self) -> f32 {
        TOTAL - self.volume
    }
    fn head(&self) -> f32 {
        self.volume - self.depth_b()
    }
    fn hinge_travel(&self) -> f32 {
        (1.0 - self.head().abs() * 7.5).clamp(0.0, 1.0)
    }
    fn level(depth: f32) -> f32 {
        422.0 - 82.0 * depth
    }
    fn discharge(&self) -> f32 {
        self.pipe * 0.63 * self.head().abs().sqrt() * self.head().signum()
    }
}

impl Work<6> for Gate {
    const COUNT: u32 = 8;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.witnessed;
        Some(match id {
            0 => Splitter.at(
                xy(320.0 + self.feeder * 95.0, 371.0),
                self.feeder > 0.79,
                free,
            ),
            1 => Sluice.at(xy(491.0, 407.0 - 57.0 * self.pipe), self.pipe > 0.35, free),
            2 => Sluice.at(
                xy(530.0 + 52.0 * self.swing, 349.0),
                self.swing > 0.72,
                free,
            ),
            3 => WitnessFloat.at(xy(456.0, Self::level(self.volume)), false, false),
            4 => WitnessFloat.at(xy(616.0, Self::level(self.depth_b())), false, false),
            5 => Ferry.at(
                xy(438.0 + 246.0 * self.crossing, 390.0 - 12.0 * self.crossing),
                self.crossing > 0.97,
                false,
            ),
            6 => Bollard.at(
                xy(684.0, 362.0),
                self.crossing > 0.97,
                free && self.crossing > 0.97,
            ),
            7 => super::deposition::item(32),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0..=2 => Handle::Rail,
            7 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            0 => self.feeder = span(at.x, 320.0, 415.0),
            1 => self.pipe = span(407.0 - at.y, 0.0, 57.0),
            2 => self.swing = span(at.x, 530.0, 582.0).min(self.hinge_travel()),
            _ => {}
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 7 {
            super::deposition::wash(
                at,
                [
                    xy(456., Self::level(self.volume)),
                    xy(616., Self::level(self.depth_b())),
                ],
            );
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 6 {
            self.witnessed = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.witnessed {
            return;
        }
        let incoming = (1.0 - 2.0 * self.feeder).max(0.0) * 0.36 * self.depth_b().min(0.07) / 0.07;
        let discharge = self.discharge();
        let bound = 0.5 * self.head().abs();
        self.volume =
            (self.volume + dt * incoming - (dt * discharge).clamp(-bound, bound)).clamp(0.0, TOTAL);
        self.swing = self.swing.min(self.hinge_travel());
        let push = (2.0 * self.feeder - 1.0).max(0.0) * self.swing;
        let pass = (self.swing - 0.70).max(0.0) / 0.30;
        self.crossing = (self.crossing + dt * push * pass * 0.44).min(1.0);
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => self.crossing,
            1 => self.volume / TOTAL,
            2 => self.swing,
            3 => f32::from(self.witnessed),
            4 => Self::level(self.volume),
            5 => Self::level(self.depth_b()),
            6 => self.discharge().abs(),
            7 => self.feeder,
            8 => self.pipe,
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 6] {
        [
            self.feeder,
            self.pipe,
            self.swing,
            self.volume,
            self.crossing,
            f32::from(self.witnessed),
        ]
    }
    fn read([feeder, pipe, swing, volume, crossing, end]: [f32; 6]) -> Option<Self> {
        let out = Self {
            feeder,
            pipe,
            swing,
            volume,
            crossing,
            witnessed: flag(end)?,
        };
        let valid = [feeder, pipe, swing, crossing].into_iter().all(unit)
            && (0.0..=TOTAL).contains(&volume);
        (valid && (!out.witnessed || crossing > 0.97)).then_some(out)
    }
}
