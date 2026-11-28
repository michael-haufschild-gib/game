use super::light::{Lamp, Moments, radiance};
use super::parcel::Gas;
use super::{CELLS, HEIGHT, WIDTH};

#[derive(Clone, Copy)]
pub(super) struct Cell {
    depth: f32,
    warmth: f32,
}
impl Cell {
    pub(super) const EMPTY: Self = Self {
        depth: 0.,
        warmth: 0.,
    };
}

fn footprint(g: Gas, field: &mut [Cell; CELLS]) {
    let hot = (g.heat - 0.24).max(0.);
    let opacity = hot * hot * g.amount * 3.45;
    if opacity < 0.001 {
        return;
    }
    let cx = g.x * WIDTH as f32;
    let cy = g.y * HEIGHT as f32;
    let rx = (0.036 + g.amount * 0.054 + g.age.min(1.) * 0.012) * WIDTH as f32;
    let ry = (0.099 + hot * 0.091 + g.up * 0.044) * HEIGHT as f32;
    let shear = g.vx * ry * 0.79;
    let curl = g.curl * rx * 2.3;
    let extent = rx + shear.abs() + curl.abs();
    let right = ((cx + extent).ceil() as usize).min(WIDTH);
    let left = ((cx - extent).floor() as usize).min(right);
    let bottom = ((cy + ry).ceil() as usize).min(HEIGHT);
    let top = ((cy - ry).floor() as usize).min(bottom);
    for row in top..bottom {
        let dy = (row as f32 + 0.5 - cy) / ry;
        // The volatile sheet leans into the flow. Mixing and cooling narrow
        // its upper edge. The issuing eddy bends each rising tip continuously.
        let tip = (-dy).clamp(0., 1.);
        let width = rx * (1. - 0.72 * tip);
        let mid = cx - shear * dy + curl * tip * tip;
        for col in left..right {
            let dx = (col as f32 + 0.5 - mid) / width;
            let kernel = (1. - dx * dx - dy * dy).max(0.);
            let weight = opacity * kernel * kernel;
            let cell = &mut field[row * WIDTH + col];
            cell.depth += weight;
            cell.warmth += weight * g.heat;
        }
    }
}

fn colour(cell: Cell) -> [u8; 4] {
    if cell.depth < 0.004 {
        return [0; 4];
    }
    let t = ((cell.warmth / cell.depth - 0.24) / 0.95).clamp(0., 1.0);
    let a = (255. * cell.depth / (0.8 + cell.depth)).round() as u8;
    if a == 0 {
        return [0; 4];
    }
    [
        (139. + 116. * t.sqrt()) as u8,
        (28. + 207. * t) as u8,
        (9. + 158. * t * t * t) as u8,
        a,
    ]
}

pub(super) fn develop(
    packets: &[Gas],
    field: &mut [Cell; CELLS],
    pixels: &mut [[u8; 4]; CELLS],
    mouth: &[u8; CELLS],
) -> (Lamp, f32) {
    field.fill(Cell::EMPTY);
    for g in packets.iter().filter(|g| g.amount > 0.) {
        footprint(*g, field);
    }
    let mut moments = Moments::default();
    let mut energy = 0.;
    for (i, (cell, pixel)) in field.iter().zip(pixels).enumerate() {
        *pixel = colour(*cell);
        if pixel[3] != 0 {
            let light = radiance(*pixel);
            energy += light;
            moments.add(i % WIDTH, i / WIDTH, light * (f32::from(mouth[i]) / 255.));
        }
    }
    (moments.lamp(), energy / CELLS as f32)
}
