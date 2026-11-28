use super::people::Company;
const WIDTH: f32 = 458.0;

// The shore follows the top of the clay in the courtyard painting.
// The solids are its near edge, two shoulders and the hand over an ear.
pub(super) fn shore(x: f32) -> f32 {
    let marks = [117.0, 115.8, 117.0, 119.9, 124.0, 127.2, 130.0, 133.8, 130.1];
    let u = (8.0 * x / WIDTH).clamp(0.0, 7.999);
    let i = u as usize;
    marks[i] + (marks[i + 1] - marks[i]) * (u - i as f32)
}

#[derive(Clone, Copy, Default)]
pub(super) struct Seed(u32);
impl Seed {
    pub(super) const fn new() -> Self { Self(0x37d9_c14b) }
    fn next(&mut self) -> u32 {
        self.0 = self.0.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        self.0
    }
    pub(super) fn fraction(&mut self) -> f32 {
        (self.next() >> 8) as f32 / 16_777_216.0
    }
    // An adjacent particle must not inherit the previous particle's next
    // three drops each time the streams step through a new fall.
    fn fork(&mut self) -> Self {
        let mut n = self.next();
        n = (n ^ (n >> 16)).wrapping_mul(0x85eb_ca6b);
        n = (n ^ (n >> 13)).wrapping_mul(0xc2b2_ae35);
        Self(n ^ (n >> 16))
    }
}

#[derive(Clone, Copy, Default)]
pub(super) struct Stone {
    x: f32,
    y: f32,
    vx: f32,
    vy: f32,
    depth: f32,
    weather: Seed,
    // A stone on water spreads into a ring. A stone on a body bounces once.
    rest: f32,
    material: u8,
}

pub(super) enum Landing {
    Water(f32, f32, f32),
    Skin(usize),
}

impl Stone {
    pub(super) fn born(seed: &mut Seed) -> Self {
        let mut local = seed.fork();
        let wet = local.fraction() < 0.48;
        Self::issued(local, wet, true)
    }

    fn issued(mut seed: Seed, wet: bool, spread: bool) -> Self {
        let x = seed.fraction() * (WIDTH + 21.0) - 5.0;
        let y = if spread { seed.fraction() * 116.0 } else { -2.0 - seed.fraction() * 10.0 };
        let vx = -5.0 - seed.fraction() * 7.0;
        let depth = if wet { seed.fraction() * 0.48 } else { 0.48 + seed.fraction() * 0.52 };
        Self { x, y, vx, vy: 24.0 + y.max(0.0) * 0.53, depth, weather: seed, rest: 0.0, material: 0 }
    }

    fn bed(self) -> f32 {
        let edge = shore(self.x);
        if self.depth < 0.48 {
            100.4 + (edge - 100.4) * (self.depth / 0.48)
        } else {
            edge + (self.depth - 0.48) * 16.0
        }
    }

    pub(super) fn step(&mut self, people: &Company, dt: f32) -> Option<Landing> {
        if self.rest > 0.0 {
            self.rest -= dt;
            if self.rest <= 0.0 { *self = Self::issued(self.weather, self.depth < 0.48, false); }
            return None;
        }
        let before = self.y;
        self.vy = (self.vy + dt * 146.0).min(184.0);
        self.x += dt * self.vx;
        self.y += dt * self.vy;
        if self.depth >= 0.48 && self.material == 0
            && let Some((who, y)) = people.contact(self.x, before, self.y)
        {
            self.y = y;
            self.vy *= -0.23;
            self.vx = if who == 0 { 18.5 } else { -15.0 };
            self.material = 2;
            return Some(Landing::Skin(who));
        }
        if self.y < self.bed() { return None; }
        self.y = self.bed();
        self.rest = if self.depth < 0.48 { 0.24 } else { 0.12 };
        self.material = if self.depth < 0.48 { 3 } else { 4 };
        (self.material == 3).then_some(Landing::Water(self.x, self.depth * 310.0, self.vy * 0.037))
    }

    pub(super) fn print(self) -> [f32; 4] {
        let mark = if self.material >= 3 { self.rest } else { self.vy * 0.018 };
        [self.x, self.y, mark, f32::from(self.material) + self.depth * 0.5]
    }
}
