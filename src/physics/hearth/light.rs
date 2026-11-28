use super::{HEIGHT, WIDTH};

#[derive(Clone, Copy)]
pub(super) struct Lamp {
    pub(super) power: f32,
    pub(super) x: f32,
    pub(super) y: f32,
    pub(super) half_x: f32,
    pub(super) half_y: f32,
}

impl Lamp {
    pub(super) const COLD: Self = Self {
        power: 0.,
        x: 0.5,
        y: 0.9,
        half_x: 0.,
        half_y: 0.,
    };
}

#[derive(Default)]
pub(super) struct Moments {
    sum: f32,
    x: f32,
    y: f32,
    xx: f32,
    yy: f32,
}

impl Moments {
    pub(super) fn add(&mut self, col: usize, row: usize, weight: f32) {
        let x = (col as f32 + 0.5) / WIDTH as f32;
        let y = (row as f32 + 0.5) / HEIGHT as f32;
        self.sum += weight;
        self.x += weight * x;
        self.y += weight * y;
        self.xx += weight * x * x;
        self.yy += weight * y * y;
    }

    pub(super) fn lamp(self) -> Lamp {
        if self.sum <= 0. {
            return Lamp::COLD;
        }
        let x = self.x / self.sum;
        let y = self.y / self.sum;
        Lamp {
            power: self.sum / (WIDTH * HEIGHT) as f32,
            x,
            y,
            half_x: (2. * (self.xx / self.sum - x * x).max(0.).sqrt()).min(0.5),
            half_y: (2. * (self.yy / self.sum - y * y).max(0.).sqrt()).min(0.5),
        }
    }
}

pub(super) fn radiance(rgba: [u8; 4]) -> f32 {
    let [r, g, b, a] = rgba.map(f32::from);
    (54. * r + 183. * g + 19. * b) * a / (256. * 255. * 255.)
}
