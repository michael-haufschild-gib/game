//! Face fluxes of the high extract and low cross-door. For each column, the
//! difference of the horizontal face fluxes has to leave vertically. Integrate
//! upward from the impermeable floor: the net flux out of the ceiling is then
//! concentrated at the actual high vent. Outside make-up air carries no soot.
use super::field::{CELLS, COLS, DX, DY, LEFT, ROWS, TOP};

#[derive(Clone, Copy, Default)]
pub(super) struct Cell {
    pub(super) incoming: [f32; 4], // west, east, north, south, per second
    pub(super) loss: f32,
    pub(super) emission: f32,
}
#[derive(Clone)]
pub(super) struct Ducts(pub(super) [Cell; CELLS]);
const fn triangle(y: f32, centre: f32, half: f32) -> f32 {
    (1.0 - (y - centre).abs() / half).max(0.0)
}
fn wind(x: f32, y: f32, vent: f32, door: f32) -> f32 {
    let aperture = ((x - 567.0) / 72.0).clamp(0.0, 1.0);
    let intake = 0.44 + 0.56 * triangle(y, 331.0, 140.0);
    let exhaust = (1.6 + 126.0 * vent) * (1.0 - 2.0 * aperture) * intake;
    // The two equal-area mouth profiles begin four cells apart vertically.
    let along = (x - LEFT + DX * 0.5) / (COLS as f32 * DX);
    let outside = triangle(y, 351.0, 60.0);
    let inside = triangle(y, 271.0, 60.0);
    exhaust - 178.0 * door * (inside + along * (outside - inside))
}
fn horizontal(face: usize, row: usize, vent: f32, door: f32) -> f32 {
    wind(LEFT + (face as f32 - 0.5) * DX, TOP + row as f32 * DY, vent, door)
}

/// Within the outer half cells the wind at the performer's plane falls
/// away to the sheltered air behind the jambs and the tray.
pub(super) fn at(x: f32, y: f32, vent: f32, door: f32) -> f32 {
    let u = (x - LEFT) / DX + 0.5;
    let v = (y - TOP) / DY + 0.5;
    let edge = u.min(COLS as f32 - u).min(v).min(ROWS as f32 - v);
    if !x.is_finite() || !y.is_finite() || edge <= 0.0 { return 0.0; }
    wind(x, y, vent, door) * (2.0 * edge).min(1.0)
}
fn emission(x: f32, y: f32, tongue: f32) -> f32 {
    if tongue <= 0.0 { return 0.0; }
    let exposed = 82.0 * tongue;
    let source = 404.0 + exposed;
    let width = 25.0 + 26.0 * tongue;
    // Drawing the tongue exposes the fixed ash bed between its heel and the moving lip.
    let bed = triangle(x, 404.0 + exposed * 0.5, exposed * 0.5);
    16.0 * tongue * (triangle(x, source, width) + bed) * triangle(y, 371.0, 24.0)
}
impl Ducts {
    pub(super) fn opened(vent: f32, door: f32, tongue: f32) -> Self {
        let mut cells = [Cell::default(); CELLS];
        for x in 0..COLS {
            let mut south = 0.0;
            for y in (0..ROWS).rev() {
                let west = horizontal(x, y, vent, door);
                let east = horizontal(x + 1, y, vent, door);
                let north = south + (east - west) * DY / DX;
                let incoming = [west / DX, -east / DX, north / DY, -south / DY].map(|q| q.max(0.0));
                let outgoing = [-west / DX, east / DX, -north / DY, south / DY].map(|q| q.max(0.0));
                cells[y * COLS + x] = Cell {
                    incoming,
                    loss: outgoing.iter().sum(),
                    emission: emission(LEFT + x as f32 * DX, TOP + y as f32 * DY, tongue),
                };
                south = north;
            }
        }
        Self(cells)
    }
}
