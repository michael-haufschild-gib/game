use super::{
    HOMES, Stairs,
    cargo::{Body, LOOSE, WIDTH},
};
use crate::core::checkpoint::{slot, unit};
use crate::core::rig::{Grip, Travel};
pub(crate) const SIZE: usize = 6 + WIDTH * 2;
impl Stairs {
    pub(crate) fn restore(f: &[f32]) -> Option<Self> {
        if !matches!(f.len(), 6 | SIZE) {
            return None;
        }
        let max = if f.len() == 6 { 3 } else { LOOSE };
        let bags = [slot(f[0], max)?, slot(f[1], max)?];
        if (1..=3).contains(&bags[0]) && bags[0] == bags[1] {
            return None;
        }
        if !unit(f[2])
            || !unit(f[3])
            || !crate::core::checkpoint::bit(f[4])
            || !crate::core::checkpoint::bit(f[5])
            || f[4] == 1. && f[2] < 0.93
        {
            return None;
        }
        let mut cargo = HOMES.map(|p| Body::at(p.x, p.y));
        for (body, fields) in cargo.iter_mut().zip(f[6..].chunks_exact(WIDTH)) {
            *body = Body::load(fields)?;
        }
        if cargo.iter().all(|b| b.on_sack()) {
            return None;
        }
        let s = Self {
            bags,
            cargo,
            line: Travel::at(f[2]),
            tackle: Travel::at(f[3]),
            latched: f[4] == 1.,
            crossed: f[5] == 1.,
            grip: Grip::default(),
        };
        (!s.crossed || s.ready()).then_some(s)
    }
    pub(super) fn record(&self, field: usize) -> f32 {
        let config = [
            self.bags[0].into(),
            self.bags[1].into(),
            self.line.position,
            self.tackle.position,
            self.latched.into(),
            self.crossed.into(),
        ];
        if field < 6 {
            return config[field];
        }
        self.cargo
            .get((field - 6) / WIDTH)
            .map_or(0., |b| b.fields()[(field - 6) % WIDTH])
    }
}
