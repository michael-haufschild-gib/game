//! World-local theatrical hemp, cotton, gauze and printed paper.
//! Positions remain resident while the camera visits neighbouring rooms.
mod contacts;
pub(crate) mod mesh;
mod pattern;
mod solver;
pub(crate) mod vector;
use contacts::Obstacle;
use pattern::Pattern;
use solver::Patch;
use std::cell::RefCell;
type House = [Option<Box<Patch>>; 64];
thread_local! {static HOUSE: RefCell<House> = const {RefCell::new([const { None };64])};}

fn with_patch<T>(scene: u32, read: impl FnOnce(&mut Patch) -> T) -> Option<T> {
    let cut = Pattern::at(scene as usize)?;
    HOUSE.with_borrow_mut(|house| {
        let patch = house
            .get_mut(scene as usize)?
            .get_or_insert_with(|| Box::new(Patch::new(cut)));
        Some(read(patch))
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn drapery_reset() {
    HOUSE.replace([const { None }; 64]);
}

/// Material, columns, rows, attachment coordinates and cut dimensions.
#[unsafe(no_mangle)]
pub extern "C" fn drapery_meta(scene: u32, field: u32) -> f32 {
    let Some(cut) = Pattern::at(scene as usize) else {
        return 0.0;
    };
    match field {
        0 => f32::from(cut.material as u8),
        1 => cut.cols as f32,
        2 => cut.rows as f32,
        3 => cut.anchor.x,
        4 => cut.anchor.y,
        5 => cut.width,
        6 => cut.length,
        _ => 0.0,
    }
}
/// Add a local solid for the next frame, alongside both characters.
#[unsafe(no_mangle)]
pub extern "C" fn drapery_contact(scene: u32, x: f32, y: f32, radius: f32, dx: f32, dy: f32) {
    if let Some(solid) = Obstacle::prop(x, y, radius, dx, dy) {
        with_patch(scene, |p| p.pending.add(solid));
    }
}
/// Extend the last carrier into a swept capsule along its visible rotating beam.
#[unsafe(no_mangle)]
pub extern "C" fn drapery_span(scene: u32, ax: f32, ay: f32, dx: f32, dy: f32) {
    with_patch(scene, |p| p.pending.span(ax, ay, dx, dy));
}
/// Shape of Mara's lowered back, relative to her actual native feet.
#[unsafe(no_mangle)]
pub extern "C" fn drapery_bend(scene: u32, x: f32, y: f32, ax: f32, ay: f32) {
    with_patch(scene, |p| {
        p.pending.bend(vector::V::new(x, y), vector::V::new(ax, ay))
    });
}
/// Flags encode Mara (1), Silvio (2) and reduced motion (4).
#[unsafe(no_mangle)]
pub extern "C" fn drapery_step(scene: u32, seconds: f32, flags: u32) {
    with_patch(scene, |p| p.step(scene, seconds, flags));
}

/// The live interleaved x/y positions. Rebind the JS view when Wasm memory grows.
#[unsafe(no_mangle)]
pub extern "C" fn drapery_points(scene: u32) -> *const f32 {
    with_patch(scene, |p| p.points().as_ptr()).unwrap_or(std::ptr::null())
}
/// A single coordinate for stage geometry inspection on native platforms.
#[unsafe(no_mangle)]
pub extern "C" fn drapery_coordinate(scene: u32, node: u32, axis: u32) -> f32 {
    if axis > 1 || node >= 24 {
        return 0.0;
    }
    with_patch(scene, |p| {
        p.points()
            .get(node as usize * 2 + axis as usize)
            .copied()
            .unwrap_or(0.0)
    })
    .unwrap_or(0.0)
}
