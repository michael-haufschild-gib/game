//! The two printed supper cloths. The rectangular sampling domain includes
//! the transparent margins of the torn plate. Each 7 × 7 cut is independent.
mod cloth;
mod face;
mod loading;
mod stitch;
use crate::physics::drapery::vector::V;
use cloth::{Cloth, Pin};
use loading::{Finger, Rain};
use std::cell::RefCell;

const COLS: usize = 7;
const COUNT: usize = COLS * COLS;
const STEP: f32 = 1.0 / 120.0;
struct Feast {
    cloths: [Cloth; 2],
    seam: f32,
    fraction: f32,
}
thread_local! {
    static LOOM: RefCell<Option<Feast>> = const {RefCell::new(None)};
    static FINGER: std::cell::Cell<Finger> = const {std::cell::Cell::new(Finger::ABSENT)};
}
impl Feast {
    fn hung(seam: f32) -> Self {
        Self {
            cloths: [Cloth::cut(Pin::Wall, seam), Cloth::cut(Pin::Runner, seam)],
            seam,
            fraction: 0.0,
        }
    }
    fn advance(&mut self, dt: f32, seam: f32, rain: Rain, finger: Finger, quiet: bool) {
        let time = self.fraction + dt.min(0.125);
        let steps = ((time + 0.000_001) / STEP).floor() as usize;
        self.fraction = (time - steps as f32 * STEP).max(0.0);
        for frame in 1..=steps {
            let x = self.seam + (seam - self.seam) * frame as f32 / steps as f32;
            for cloth in &mut self.cloths {
                cloth.step(x, rain, finger, quiet);
            }
        }
        if steps > 0 {
            self.seam = seam;
        }
        for cloth in &mut self.cloths {
            cloth.present(seam);
        }
    }
}
fn valid_rail(x: f32) -> Option<f32> {
    x.is_finite().then(|| x.clamp(452.0, 516.0))
}

/// Install a saved or newly approached runner with both hems at rest.
#[unsafe(no_mangle)]
pub extern "C" fn feast_linen_reset(seam_x: f32) {
    LOOM.replace(valid_rail(seam_x).map(Feast::hung));
    FINGER.set(Finger::ABSENT);
}
/// The boy's actual working fingertip, with zero pressure when he withdraws.
#[unsafe(no_mangle)]
pub extern "C" fn feast_linen_finger(x: f32, y: f32, pressure: f32) {
    FINGER.set(Finger::new(V::new(x, y), pressure));
}
/// Stage-local drip abscissa, incident rain intensity 0–1. Flag bit 0 limits motion.
#[unsafe(no_mangle)]
pub extern "C" fn feast_linen_step(seconds: f32, seam_x: f32, drip_x: f32, rate: f32, flags: u32) {
    let Some(seam) = valid_rail(seam_x) else {
        return;
    };
    LOOM.with_borrow_mut(|slot| {
        let rig = slot.get_or_insert_with(|| Feast::hung(seam));
        if seconds.is_finite() && seconds > 0.0 {
            rig.advance(
                seconds,
                seam,
                Rain::new(drip_x, rate),
                FINGER.get(),
                flags & 1 != 0,
            );
        }
    });
}
/// Interleaved local x/y. Bind 98 floats per panel after reset; rebind on Wasm memory growth.
#[unsafe(no_mangle)]
pub extern "C" fn feast_linen_points(panel: u32) -> *const f32 {
    LOOM.with_borrow(|s| {
        s.as_ref()
            .and_then(|f| f.cloths.get(panel as usize))
            .map_or(std::ptr::null(), |c| c.packed.as_ptr())
    })
}
/// Retained local water on those same 49 vertices, including the loaded collar.
#[unsafe(no_mangle)]
pub extern "C" fn feast_linen_wet(panel: u32) -> *const f32 {
    LOOM.with_borrow(|s| {
        s.as_ref()
            .and_then(|f| f.cloths.get(panel as usize))
            .map_or(std::ptr::null(), |c| c.water().as_ptr())
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn feast_linen_moisture(panel: u32, node: u32) -> f32 {
    LOOM.with_borrow(|s| {
        s.as_ref()
            .and_then(|f| f.cloths.get(panel as usize))
            .and_then(|c| c.water().get(node as usize))
            .copied()
            .unwrap_or(0.0)
    })
}
/// The same mesh coordinate for native inspection without dereferencing a Wasm pointer.
#[unsafe(no_mangle)]
pub extern "C" fn feast_linen_coordinate(panel: u32, node: u32, axis: u32) -> f32 {
    if node >= COUNT as u32 || axis > 1 {
        return 0.0;
    }
    LOOM.with_borrow(|s| {
        s.as_ref()
            .and_then(|f| f.cloths.get(panel as usize))
            .map_or(0.0, |c| c.packed[(node * 2 + axis) as usize])
    })
}
