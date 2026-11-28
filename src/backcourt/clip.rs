//! A proof rides in the same spring clip from the court window to the rack.
use super::bench::Bench;
use std::cell::Cell;

const START: f32 = 53. * 960. + 289.;
const END: f32 = 55. * 960. + 863.;
const RUN: f32 = END - START;
const DROP: f32 = 43.;
const BOW: f32 = 8.;
pub(super) const WIDTH: usize = 3;

#[derive(Clone, Copy, Default, PartialEq)]
struct Clip {
    travel: f32,
    speed: f32,
    delivered: bool,
}

thread_local! {
    static CLIP: Cell<Clip> = const {Cell::new(Clip{travel:0.,speed:0.,delivered:false})};
}

#[unsafe(no_mangle)]
pub extern "C" fn court_wire_y(world_x: f32) -> f32 {
    let t = ((world_x - START) / RUN).clamp(0., 1.);
    312. + DROP * t + 4. * BOW * t * (1. - t)
}

#[unsafe(no_mangle)]
pub extern "C" fn court_clip(field: u32) -> f32 {
    let clip = CLIP.get();
    match field {
        0 => START + clip.travel,
        1 => clip.speed,
        2 => f32::from(clip.delivered),
        3 => START,
        4 => END,
        _ => 0.,
    }
}

pub(super) fn clear() {
    CLIP.set(Clip::default());
}
pub(super) fn arrived() -> bool {
    CLIP.get().travel == RUN
}
pub(super) fn return_to_owner() {
    let mut clip = CLIP.get();
    clip.delivered = true;
    CLIP.set(clip);
}

pub(super) fn tick(dt: f32) {
    let mut clip = CLIP.get();
    if clip.travel >= RUN {
        return;
    }
    let slope = (DROP + 4. * BOW * (1. - 2. * clip.travel / RUN)) / RUN;
    let acceleration = 650. * slope / (1. + slope * slope) - 0.035 * clip.speed;
    clip.speed = (clip.speed + dt * acceleration).max(0.);
    clip.travel = (clip.travel + dt * clip.speed).min(RUN);
    if clip.travel == RUN {
        clip.speed = 0.;
    }
    CLIP.set(clip);
}

pub(super) fn saved(index: usize) -> f32 {
    let clip = CLIP.get();
    [clip.travel, clip.speed, f32::from(clip.delivered)][index]
}

pub(super) fn restore(values: &[f32], s: Bench) -> bool {
    let [travel, speed, given] = *values else {
        return false;
    };
    if !(0. ..=RUN).contains(&travel)
        || !(0. ..=225.).contains(&speed)
        || ![0., 1.].contains(&given)
    {
        return false;
    }
    let clip = Clip {
        travel,
        speed,
        delivered: given == 1.,
    };
    if s.destination == 0 && clip != Clip::default() {
        return false;
    }
    if s.compared && travel != RUN || travel == RUN && speed != 0. {
        return false;
    }
    if clip.delivered && (!s.compared || !s.answered) {
        return false;
    }
    CLIP.set(clip);
    true
}
