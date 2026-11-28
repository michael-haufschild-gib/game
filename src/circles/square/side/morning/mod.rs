//! Three treadles release successive stops of the counterweighted scene drum.
mod cups;
pub use cups::{morning_yard, morning_yard_restore};
use std::cell::Cell;
use std::f32::consts::PI;

const JOIN: f32 = 63. * 960.;
const TREADS: [f32; 3] = [-118., -26., 73.];
const HALF_WIDTH: f32 = 22.;
const THIRD: f32 = PI / 3.;

#[derive(Default, Clone, Copy)]
struct Drum {
    notch: usize,
    angle: f32,
    speed: f32,
}

impl Drum {
    fn turn(&mut self, dt: f32) {
        let stop = self.notch as f32 * THIRD;
        if self.angle >= stop {
            return;
        }
        // The counterweight unwinds from an eccentric drum. Bearing and cord
        // friction limit its speed until the released tooth meets the pawl.
        let torque = 5.9 + 1.1 * self.angle.cos();
        self.speed += (torque - 2.6 * self.speed) * dt;
        self.angle += self.speed * dt;
        if self.angle >= stop {
            self.angle = stop;
            self.speed = 0.;
        }
    }

    fn tread(&mut self) {
        let Some(at) = TREADS.get(self.notch) else { return };
        if crate::physics::traverse::bears_tread(JOIN + at, HALF_WIDTH) {
            self.notch += 1;
        }
    }
}

thread_local! { static DRUM: Cell<Drum> = Cell::default(); }

#[unsafe(no_mangle)]
pub extern "C" fn morning_restore(notch: u32, angle: f32, speed: f32) -> u32 {
    let stop = notch as f32 * THIRD;
    if notch > 3 || !(0. ..=stop).contains(&angle) || !(0. ..=3.).contains(&speed)
        || (angle == stop && speed != 0.)
    {
        return 0;
    }
    DRUM.set(Drum { notch: notch as usize, angle, speed });
    1
}

#[unsafe(no_mangle)]
pub extern "C" fn morning_step(seconds: f32, printed: u32) {
    if printed != 1 || !seconds.is_finite() || seconds <= 0. {
        return;
    }
    let mut drum = DRUM.get();
    drum.tread();
    let dt = seconds.min(0.1);
    let steps = (dt * 120.).ceil() as u32;
    for _ in 0..steps {
        drum.turn(dt / steps as f32);
        cups::flow(dt / steps as f32, drum.angle);
    }
    DRUM.set(drum);
}

#[unsafe(no_mangle)]
pub extern "C" fn morning_get(field: u32) -> f32 {
    let d = DRUM.get();
    match field {
        0 => d.notch as f32,
        1 => d.angle,
        2 => d.speed,
        3..=5 => TREADS[(field - 3) as usize],
        6 => HALF_WIDTH,
        _ => 0.,
    }
}
