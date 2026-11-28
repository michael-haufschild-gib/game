//! Long gravity waves in the short mill-water reach beneath the petitions.
use super::boat::{Hull, START};
use std::cell::RefCell;
const N: usize = 66;
pub(super) const LEFT: f32 = 480.;
pub(super) const SPACING: f32 = 9.;
struct Race {
    h: [f32; N],
    v: [f32; N],
}
impl Race {
    const fn quiet() -> Self {
        Self {
            h: [0.; N],
            v: [0.; N],
        }
    }
    fn index(x: f32) -> usize {
        ((x - LEFT) / SPACING).round().clamp(1., (N - 2) as f32) as usize
    }
    fn boat(&mut self, h: Hull, dt: f32) {
        let drive = h.vx / 122.;
        let lift = h.vy / 16.;
        let bow = Self::index(h.x + 35.);
        let stern = Self::index(h.x - 32.);
        self.v[bow] += dt * (19. * drive + 12. * lift);
        self.v[stern] += dt * (-17. * drive + 10. * lift);
    }
    fn propagate(&mut self, dt: f32) {
        for i in 1..N - 1 {
            self.v[i] +=
                (52. * (self.h[i - 1] + self.h[i + 1] - 2. * self.h[i]) - 1.03 * self.v[i]) * dt;
        }
        for i in 1..N - 1 {
            self.h[i] = (self.h[i] + self.v[i] * dt).clamp(-5., 5.);
        }
        self.h[0] = self.h[1];
        self.h[N - 1] = self.h[N - 2];
    }
}
thread_local! {static RACE:RefCell<Race>=const{RefCell::new(Race::quiet())};}
pub(super) fn reset() {
    RACE.replace(Race::quiet());
}
pub(super) fn step(h: Hull, dt: f32) {
    RACE.with_borrow_mut(|w| {
        w.boat(h, dt);
        w.propagate(dt);
    });
}
#[unsafe(no_mangle)]
pub extern "C" fn hearing_water(i: usize) -> f32 {
    RACE.with_borrow(|w| w.h.get(i).copied().unwrap_or(0.))
}
pub(super) fn support(x: f32) -> (f32, f32) {
    let stern = hearing_water(Race::index(x - 30.));
    let bow = hearing_water(Race::index(x + 30.));
    ((stern + bow) * 0.5, (bow - stern) / 60.)
}
#[unsafe(no_mangle)]
pub extern "C" fn hearing_wake(world: f32, strength: f32) {
    let x = world - super::boat::BASE;
    if !(LEFT..=1065.).contains(&x) || !strength.is_finite() || super::RIVER.get().phase == 0 {
        return;
    }
    RACE.with_borrow_mut(|w| {
        let i = Race::index(x);
        w.v[i] += (strength * 0.32).clamp(-7., 7.);
    });
}
pub(super) fn waterline(x: f32) -> f32 {
    let mut hull = Hull::new();
    hull.x = x.max(START);
    hull.level()
}
