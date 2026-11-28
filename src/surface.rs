//! A closed, shallow canal. Elevation lives in cells; horizontal velocities
//! live on shared faces. Each face flux leaves one cell and enters its neighbour.
//! World coordinates and elevations use stage pixels.

use std::cell::RefCell;

pub mod river;
mod body;
pub(crate) use body::{body_displacement, shore_speed};

#[path = "surface_window.rs"]
mod window;

const COLS: usize = 128;
const ROWS: usize = 24;
const CELLS: usize = COLS * ROWS;
const DX: f32 = 960.0 / COLS as f32;
const DZ: f32 = 150.0 / ROWS as f32;
const DEPTH: f32 = 42.0;
const GRAVITY: f32 = 245.0;
const DT: f32 = 1.0 / 120.0;
const DRAG: f32 = 1.0 - 0.65 * DT;

// The maximum Courant number in this grid is below 0.2, including the diagonal.
struct Canal {
    height: [f32; CELLS],
    u: [f32; (COLS + 1) * ROWS],
    v: [f32; (ROWS + 1) * COLS],
    remainder: f32,
    origin: f32,
}

impl Canal {
    const fn calm() -> Self {
        Self {
            height: [0.0; CELLS],
            u: [0.0; (COLS + 1) * ROWS],
            v: [0.0; (ROWS + 1) * COLS],
            remainder: 0.0,
            origin: 0.0,
        }
    }

    fn accelerate(&mut self) {
        for row in 0..ROWS {
            let cells = &self.height[row * COLS..(row + 1) * COLS];
            let faces = &mut self.u[row * (COLS + 1) + 1..(row + 1) * (COLS + 1) - 1];
            for (face, pair) in faces.iter_mut().zip(cells.windows(2)) {
                *face = (*face - GRAVITY * DT * (pair[1] - pair[0]) / DX) * DRAG;
            }
        }
        for (i, face) in self.v[COLS..CELLS].iter_mut().enumerate() {
            *face = (*face - GRAVITY * DT * (self.height[i + COLS] - self.height[i]) / DZ) * DRAG;
        }
    }

    fn advance(&mut self) {
        self.accelerate();
        for (i, h) in self.height.iter_mut().enumerate() {
            let face = i + i / COLS;
            let divergence =
                (self.u[face + 1] - self.u[face]) / DX + (self.v[i + COLS] - self.v[i]) / DZ;
            *h -= DEPTH * DT * divergence;
        }
    }

    fn disturb(&mut self, x: f32, z: f32, force: f32) {
        for row in 0..ROWS {
            let rz = ((row as f32 + 0.5) * DZ - z) / 13.0;
            let band = (-0.5 * rz * rz).exp() * force;
            if band.abs() < 0.001 {
                continue;
            }
            for col in 1..COLS {
                let rx = (col as f32 * DX - x) / 15.0;
                let velocity = &mut self.u[row * (COLS + 1) + col];
                *velocity = (*velocity + band * impulse(rx)).clamp(-60.0, 60.0);
            }
        }
        for col in 0..COLS {
            let rx = ((col as f32 + 0.5) * DX - x) / 15.0;
            let band = (-0.5 * rx * rx).exp() * force;
            if band.abs() < 0.001 {
                continue;
            }
            for row in 1..ROWS {
                let rz = (row as f32 * DZ - z) / 13.0;
                let velocity = &mut self.v[row * COLS + col];
                *velocity = (*velocity + band * impulse(rz)).clamp(-60.0, 60.0);
            }
        }
    }

    fn follow(&mut self, center: f32) {
        let left = (((center - 480.0).max(0.0)) / DX).floor() * DX;
        let cells = ((left - self.origin) / DX).round() as isize;
        if cells == 0 {
            return;
        }
        self.origin = left;
        window::translate(&mut self.height, COLS, cells);
        window::translate(&mut self.u, COLS + 1, cells);
        window::translate(&mut self.v, COLS, cells);
        for row in self.u.chunks_exact_mut(COLS + 1) {
            row[0] = 0.0;
            row[COLS] = 0.0;
        }
    }

    fn step(&mut self, seconds: f32) {
        if !seconds.is_finite() || seconds <= 0.0 {
            return;
        }
        self.remainder += seconds.min(0.125);
        while self.remainder >= DT {
            self.advance();
            self.remainder -= DT;
        }
    }

    fn press(&mut self, x: f32, z: f32, strength: f32) {
        let local = x - self.origin;
        if (0.0..=960.0).contains(&local) && z.is_finite() && strength.is_finite() {
            self.disturb(local, z.clamp(0.0, 150.0), strength.clamp(-45.0, 45.0));
        }
    }

    fn row_height(&self, row: usize, cell: f32) -> f32 {
        let left = cell.floor() as usize;
        let slice = &self.height[row * COLS..(row + 1) * COLS];
        slice[left] + (slice[(left + 1).min(COLS - 1)] - slice[left]) * cell.fract()
    }
}

fn impulse(distance: f32) -> f32 {
    distance * (-0.5 * distance * distance).exp()
}

thread_local! { static CANAL: RefCell<Canal> = const { RefCell::new(Canal::calm()) }; }

#[unsafe(no_mangle)]
pub extern "C" fn surface_reset() {
    CANAL.with_borrow_mut(|canal| *canal = Canal::calm());
}

#[unsafe(no_mangle)]
pub extern "C" fn surface_disturb_at(x: f32, z: f32, strength: f32) {
    CANAL.with_borrow_mut(|canal| canal.press(x, z, strength));
}

#[unsafe(no_mangle)]
pub extern "C" fn surface_disturb(x: f32, strength: f32) {
    surface_disturb_at(x, 0.0, strength);
}

#[unsafe(no_mangle)]
pub extern "C" fn surface_tick(seconds: f32) {
    CANAL.with_borrow_mut(|canal| canal.step(seconds));
}

#[unsafe(no_mangle)]
pub extern "C" fn surface_height_at(x: f32, z: f32) -> f32 {
    if !x.is_finite() || !z.is_finite() {
        return 0.0;
    }

    let row = (z / DZ - 0.5).clamp(0.0, (ROWS - 1) as f32);
    let top = row.floor() as usize;
    CANAL.with_borrow(|canal| {
        let local = x - canal.origin;
        if !(0.0..=960.0).contains(&local) {
            return 0.0;
        }
        let cell = (local / DX - 0.5).clamp(0.0, (COLS - 1) as f32);
        let a = canal.row_height(top, cell);
        let b = canal.row_height((top + 1).min(ROWS - 1), cell);
        a + (b - a) * row.fract()
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn surface_height(x: f32) -> f32 {
    surface_height_at(x, 0.0)
}

#[unsafe(no_mangle)]
pub extern "C" fn surface_count() -> usize {
    COLS
}

#[unsafe(no_mangle)]
pub extern "C" fn surface_rows() -> usize {
    ROWS
}

/// The full row-major sheet begins at the shoreline profile. Both views remain
/// at the same linear-memory address for the life of this Wasm instance.
#[unsafe(no_mangle)]
pub extern "C" fn surface_profile() -> *const f32 {
    CANAL.with_borrow(|canal| canal.height.as_ptr())
}

#[unsafe(no_mangle)]
pub extern "C" fn surface_field() -> *const f32 {
    surface_profile()
}

#[unsafe(no_mangle)]
pub extern "C" fn surface_follow(center: f32) {
    if center.is_finite() {
        CANAL.with_borrow_mut(|canal| canal.follow(center.clamp(0.0, 960.0 * 63.0)));
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn surface_origin() -> f32 {
    CANAL.with_borrow(|canal| canal.origin)
}
