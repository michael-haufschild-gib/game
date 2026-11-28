//! Finite-volume transport of the concentration of soot in nave air.
use super::ducts::Ducts;

pub(super) const COLS: usize = 18;
pub(super) const ROWS: usize = 10;
pub(super) const CELLS: usize = COLS * ROWS;
pub(super) const LEFT: f32 = 315.;
pub(super) const TOP: f32 = 211.;
pub(super) const DX: f32 = 24.;
pub(super) const DY: f32 = 20.;
#[derive(Clone)]
pub(super) struct Air(pub(super) [f32; CELLS]);

fn uptake(lower: f32, upper: f32) -> f32 {
    // A warm, smoky parcel displaces clean air above it. A bank already full
    // of smoke cannot accept the same volume again. Each donor loss has an
    // equal recipient gain, including directly below the closed ceiling.
    (65.0 / DY) * lower * (1.0 - upper)
}
impl Air {
    pub(super) fn banked() -> Self {
        Self(std::array::from_fn(|i| {
            let row = (i / COLS) as f32 / (ROWS - 1) as f32;
            let x = LEFT + (i % COLS) as f32 * DX;
            let tongue = (1.0 - (x - 474.0).abs() / 90.0).max(0.0);
            0.84 - 0.40 * row + 0.12 * row * tongue
        }))
    }
    pub(super) fn mean(&self) -> f32 {
        self.0.iter().sum::<f32>() / CELLS as f32
    }
    pub(super) fn transect(&self) -> f32 {
        // A vertical witness at x555. Weight the physical concentrations.
        let mut total = 0.0;
        let mut moment = 0.0;
        for (r, row) in self.0.chunks_exact(COLS).enumerate() {
            total += row[10];
            moment += row[10] * (TOP + DY * r as f32);
        }
        if total > 0.0001 {
            moment / total
        } else {
            371.0
        }
    }
    pub(super) fn at(&self, x: f32, y: f32) -> f32 {
        let (u, v) = ((x - LEFT) / DX, (y - TOP) / DY);
        if !(-1.0..COLS as f32).contains(&u) || !(-1.0..ROWS as f32).contains(&v) {
            return 0.0;
        }
        let (c, r) = (u.floor() as isize, v.floor() as isize);
        let mix = |a: f32, b: f32, t: f32| a + (b - a) * t;
        let pair = |row| mix(self.sample(c, row), self.sample(c + 1, row), u - c as f32);
        mix(pair(r), pair(r + 1), v - r as f32)
    }
    fn sample(&self, c: isize, r: isize) -> f32 {
        if (0..COLS as isize).contains(&c) && (0..ROWS as isize).contains(&r) {
            self.0[r as usize * COLS + c as usize]
        } else {
            0.0
        }
    }
    pub(super) fn advect(&mut self, duct: &Ducts, dt: f32) {
        let previous = self.0;
        for (i, next) in self.0.iter_mut().enumerate() {
            let cell = duct.0[i];
            let c = previous[i];
            let ns = neighbours(i);
            let near = ns.map(|n| n.map_or(0.0, |p| previous[p]));
            let incoming = cell
                .incoming
                .iter()
                .zip(near)
                .map(|(q, k)| q * k)
                .sum::<f32>();
            let drift = incoming - cell.loss * c;
            let mixed = ns.iter().flatten().map(|&n| previous[n] - c).sum::<f32>() * 0.13;
            let rising = ns[3].map_or(0.0, |n| uptake(previous[n], c));
            let leaving = ns[2].map_or(0.0, |n| uptake(c, previous[n]));
            *next = (c + dt
                * (drift + mixed + rising - leaving + cell.emission * (1.0 - c) - 0.018 * c))
                .clamp(0., 1.);
        }
    }
}
fn neighbours(i: usize) -> [Option<usize>; 4] {
    let (x, y) = (i % COLS, i / COLS);
    [
        (x > 0).then(|| i - 1),
        (x + 1 < COLS).then_some(i + 1),
        (y > 0).then(|| i - COLS),
        (y + 1 < ROWS).then_some(i + COLS),
    ]
}
