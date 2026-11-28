//! Suspended paper bodies in the second circle. Each translate follows a
//! damped load in the wind. A held cuff projects both wrists to one point.
use std::cell::RefCell;
use std::f32::consts::TAU;

const STEP: f32 = 1.0 / 120.0;

#[derive(Clone, Copy, Default)]
struct Load {
    position: f32,
    speed: f32,
}
impl Load {
    fn pull(&mut self, towards: f32, stiffness: f32, drag: f32) {
        self.speed += (stiffness * (towards - self.position) - drag * self.speed) * STEP;
        self.position += self.speed * STEP;
    }
}

#[derive(Clone, Copy, Default)]
struct Shade {
    wrist: [Load; 2],
    angle: Load,
    hem: Load,
}

impl Shade {
    fn carry(&mut self, time: f32, wind: f32, side: f32, tied: bool) {
        let stream = if tied { 0.0 } else { side };
        let pressure = (time * 0.43 + 0.6 * stream).sin();
        let gust = (time * 0.91 - stream * 0.14).cos();
        let gap = if tied { 0.0 } else { 14.5 + 10.5 * pressure + 5.0 * gust };
        let height = 5.0 * gust + 9.0 * pressure - 15.0 * wind;
        self.wrist[0].pull(19.0 * (time * 0.24).sin() + gap * side, 4.0, 2.3);
        self.wrist[1].pull(height + stream * (4.1 * gust + 2.0), 4.2, 2.5);
        self.angle.pull(0.11 * pressure + side * 0.24 * gust - 0.026 * self.wrist[1].speed, 3.8, 2.1);
        self.hem.pull(0.9 * self.wrist[0].speed + self.angle.speed * 11.0, 6.2, 1.9);
    }
}

#[derive(Default)]
struct Wind {
    people: [Shade; 2],
    time: f32,
    remainder: f32,
    held: bool,
}
impl Wind {
    fn reset(&mut self, tied: bool) {
        *self = Self { held: tied, ..Self::default() };
        if !tied {
            self.people[0].wrist[0].position = -18.0;
            self.people[1].wrist[0].position = 18.0;
        }
    }
    fn bind_hands(&mut self) {
        let [a, b] = &mut self.people;
        for (left, right) in a.wrist.iter_mut().zip(&mut b.wrist) {
            let together = Load {
                position: (left.position + right.position) * 0.5,
                speed: (left.speed + right.speed) * 0.5,
            };
            *left = together;
            *right = together;
        }
    }
    fn tick(&mut self, seconds: f32, strength: f32, tied: bool) {
        self.remainder += seconds.min(0.1);
        while self.remainder + 1e-7 >= STEP {
            self.remainder = (self.remainder - STEP).max(0.0);
            self.time = (self.time + STEP) % (TAU * 100.0);
            for (shade, side) in self.people.iter_mut().zip([-1.0, 1.0]) {
                shade.carry(self.time, strength, side, tied);
            }
            // Cross the remaining gap under load before fastening the cuff.
            let gap = self.people[1].wrist[0].position - self.people[0].wrist[0].position;
            let rise = self.people[1].wrist[1].position - self.people[0].wrist[1].position;
            self.held = tied && (self.held || gap.hypot(rise) < 1.1);
            if self.held { self.bind_hands(); }
        }
    }
}
thread_local! { static STORM: RefCell<Wind> = RefCell::new(Wind::default()); }

#[unsafe(no_mangle)]
pub extern "C" fn squall_reset(joined: u32) {
    STORM.with_borrow_mut(|storm| storm.reset(joined != 0));
}
#[unsafe(no_mangle)]
pub extern "C" fn squall_step(seconds: f32, draft: f32, joined: u32) {
    if seconds > 0.0 && seconds.is_finite() && draft.is_finite() {
        STORM.with_borrow_mut(|s| s.tick(seconds, draft.clamp(0.0, 1.0), joined != 0));
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn squall_pose(person: u32, field: u32) -> f32 {
    STORM.with_borrow(|s| {
        let Some(shade) = s.people.get(person as usize) else { return 0.0; };
        match field {
            0 => shade.wrist[0].position,
            1 => shade.wrist[1].position,
            2 => shade.angle.position,
            3 => shade.hem.position,
            _ => 0.0,
        }
    })
}
