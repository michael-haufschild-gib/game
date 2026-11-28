//! Water behind the quay is a separate reach. A paddle, keel or outlet in
//! this reach cannot force the independent canal underneath Mara's boots.
use super::{Canal, RefCell};

thread_local! { static RIVER: RefCell<Canal> = const { RefCell::new(Canal::calm()) }; }

#[unsafe(no_mangle)]
pub extern "C" fn river_reset() {
    RIVER.with_borrow_mut(|water| *water = Canal::calm());
}

#[unsafe(no_mangle)]
pub extern "C" fn river_follow(center: f32) {
    if center.is_finite() {
        RIVER.with_borrow_mut(|water| water.follow(center.clamp(0.0, 960.0 * 63.0)));
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn river_press(x: f32, depth: f32, force: f32) {
    RIVER.with_borrow_mut(|water| water.press(x, depth, force));
}

#[unsafe(no_mangle)]
pub extern "C" fn river_tick(seconds: f32) {
    RIVER.with_borrow_mut(|water| water.step(seconds));
}

#[unsafe(no_mangle)]
pub extern "C" fn river_field() -> *const f32 {
    RIVER.with_borrow(|water| water.height.as_ptr())
}

#[unsafe(no_mangle)]
pub extern "C" fn river_origin() -> f32 {
    RIVER.with_borrow(|water| water.origin)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::physics::surface::{
        CANAL, surface_disturb_at, surface_follow, surface_reset, surface_tick,
    };

    #[test]
    fn a_wheel_sheds_a_conserved_wave_behind_the_quay_without_shaking_the_front_pool() {
        surface_reset();
        river_reset();
        let origin = 29.0 * 960.0;
        surface_follow(origin + 480.0);
        river_follow(origin + 480.0);
        river_press(origin + 225.0, 75.0, 32.0);
        river_tick(0.12);
        RIVER.with_borrow(|water| {
            assert!(water.height.iter().any(|h| h.abs() > 1.0));
            assert!(water.height.iter().sum::<f32>().abs() < 0.001);
        });
        CANAL.with_borrow(|water| assert!(water.height.iter().all(|h| *h == 0.0)));
        let before = RIVER.with_borrow(|water| water.height);
        surface_disturb_at(origin + 225.0, 75.0, -24.0);
        surface_tick(0.1);
        CANAL.with_borrow(|water| assert!(water.height.iter().any(|h| h.abs() > 0.5)));
        RIVER.with_borrow(|water| assert_eq!(before, water.height));
    }
}
