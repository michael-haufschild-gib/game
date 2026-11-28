use super::{HAND, SEAT, optics::HOME, state::Chair};

fn bits(c: Chair) -> u32 {
    u32::from(c.phase)
        | (u32::from(c.views) << 3)
        | (u32::from(c.side) << 5)
        | (u32::from(c.entered) << 7)
        | (u32::from(c.sworn) << 8)
}

#[unsafe(no_mangle)]
pub extern "C" fn chair_save(field: u32) -> f32 {
    let c = SEAT.get();
    match field {
        0 => bits(c) as f32,
        1 => c.clerk,
        2 => c.load,
        3 => c.speed,
        4 => c.shoe,
        5 => c.sat,
        _ => 0.,
    }
}

fn possible(c: Chair) -> bool {
    if c.phase > 4 || c.side > 2 || c.entered && c.side == 0 {
        return false;
    }
    if !(349. ..=HOME).contains(&c.clerk)
        || !(0. ..=7.4).contains(&c.load)
        || !(-70. ..=70.).contains(&c.speed)
        || !(0. ..=1.).contains(&c.sat)
    {
        return false;
    }
    if c.phase == 0 {
        return c == Chair::NEW;
    }
    if c.phase == 1 {
        return c.clerk == HOME && !c.sworn && c.shoe == 0.;
    }
    if c.views != 3 || c.sworn && c.phase < 3 || c.phase >= 3 && c.clerk > 568. {
        return false;
    }
    if c.phase == 4 {
        c.shoe == 1. && c.sworn
    } else {
        c.shoe == 0.
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn chair_load(
    code: f32,
    clerk: f32,
    load: f32,
    speed: f32,
    shoe: f32,
    sat: f32,
) -> u32 {
    if !(0. ..=511.).contains(&code) || code.fract() != 0. {
        return 0;
    }
    let k = code as u32;
    let c = Chair {
        phase: (k & 7) as u8,
        views: ((k >> 3) & 3) as u8,
        side: ((k >> 5) & 3) as u8,
        entered: k & 128 != 0,
        sworn: k & 256 != 0,
        clerk,
        load,
        speed,
        shoe,
        sat,
    };
    if !possible(c) {
        return 0;
    }
    if c.phase > 0
        && !crate::core::world::WORLD
            .with_borrow(|w| w.retained(38).is_some_and(|r| r.meter(3) > 0.))
    {
        return 0;
    }
    SEAT.set(c);
    HAND.set(None);
    1
}
