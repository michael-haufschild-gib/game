//! Rotating shell and separate clapper at the house entrance.
use std::cell::RefCell;

const APERTURE: f32 = 0.23;
const INERTIA: f32 = 0.08; // Clapper inertia relative to the bronze shell.

#[derive(Default)]
struct Call {
    shell: f32,
    tongue: f32,
    speed: f32,
    swing: f32,
    remainder: f32,
}

impl Call {
    fn tick(&mut self, stroke: f32) -> f32 {
        let dt = crate::core::station::TICK;
        // A slack rope carries no torque. The tongue's pivot travels with the yoke.
        let tension = (0.57 * stroke - self.shell).max(0.0) * 100.0;
        let acceleration = tension - 24.0 * self.shell.sin() - 3.8 * self.speed;
        let tongue_acceleration = -49.0 * self.tongue.sin()
            - 0.28 * acceleration * (self.shell - self.tongue).cos()
            - 1.35 * self.swing;
        self.speed += acceleration * dt;
        self.swing += tongue_acceleration * dt;
        self.shell += self.speed * dt;
        self.tongue += self.swing * dt;
        self.impact()
    }

    fn impact(&mut self) -> f32 {
        let offset = self.tongue - self.shell;
        if offset.abs() < APERTURE {
            return 0.0;
        }
        let side = offset.signum();
        self.tongue = self.shell + side * APERTURE;
        let closing = ((self.swing - self.speed) * side).max(0.0);
        let impulse = 1.22 * closing / (1.0 + 1.0 / INERTIA);
        self.speed += side * impulse;
        self.swing -= side * impulse / INERTIA;
        closing
    }

    fn advance(&mut self, seconds: f32, stroke: f32) -> f32 {
        if !seconds.is_finite() || seconds <= 0.0 || !stroke.is_finite() {
            return 0.0;
        }
        let mut strike = 0.0_f32;
        self.remainder += seconds.min(0.1);
        while self.remainder + f32::EPSILON >= crate::core::station::TICK {
            strike = strike.max(self.tick(stroke.clamp(0.0, 1.0)));
            self.remainder = (self.remainder - crate::core::station::TICK).max(0.0);
        }
        strike
    }
}

thread_local! {
    static HOUSE: RefCell<Call> = RefCell::default();
}

#[unsafe(no_mangle)]
pub extern "C" fn callbell_reset() {
    HOUSE.with_borrow_mut(|bell| *bell = Call::default());
}

#[unsafe(no_mangle)]
pub extern "C" fn callbell_step(seconds: f32, stroke: f32) -> f32 {
    HOUSE.with_borrow_mut(|bell| bell.advance(seconds, stroke))
}

#[unsafe(no_mangle)]
pub extern "C" fn callbell_angle(clapper: u32) -> f32 {
    HOUSE.with_borrow(|bell| {
        if clapper == 1 {
            bell.tongue
        } else {
            bell.shell
        }
    })
}
