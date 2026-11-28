//! Silvio has his own body. An offered elbow can lag behind Mara when she runs.
use super::{Actor, MIN_X, advance, field, route_limit};
use super::{Passenger, contact};
use std::cell::RefCell;

thread_local! {
    pub(super) static SILVIO: RefCell<Actor> = RefCell::new(Actor::apron(92.0, 800.0));
}

#[unsafe(no_mangle)]
pub extern "C" fn guide_reset(x: f32, max_x: f32) {
    if let Some(limit) = route_limit(max_x)
        && x.is_finite()
    {
        let guide = Actor::apron(x, limit);
        contact(Passenger::Silvio, &guide);
        SILVIO.replace(guide);
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn guide_restore(x: f32, y: f32, max_x: f32) {
    if let Some(limit) = route_limit(max_x)
        && x.is_finite()
        && y.is_finite()
    {
        let mut guide = Actor::apron(x, limit);
        guide.restore_height(y);
        contact(Passenger::Silvio, &guide);
        SILVIO.replace(guide);
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn guide_step(dt: f32, x: f32, y: f32, max_x: f32) {
    let Some(limit) = route_limit(max_x) else {
        return;
    };
    if !dt.is_finite() || dt <= 0.0 || !x.is_finite() || !y.is_finite() {
        return;
    }
    SILVIO.with_borrow_mut(|a| {
        a.limit = limit;
        a.target = x.clamp(MIN_X, limit);
        a.target_y = y.clamp(130.0, 535.0);
        a.boarding = super::rides::near(a.target)
            .filter(|d| d.contains(a.target) && (d.height(a.target) - a.target_y).abs() < 4.)
            .map(|d| (d.scene, a.target - d.x));
        a.pace = u32::from((a.x - a.target).abs() > 215.0);
        advance(a, dt, Passenger::Silvio);
    });
}

#[unsafe(no_mangle)]
pub extern "C" fn guide_get(i: u32) -> f32 {
    SILVIO.with_borrow(|a| field(a, i))
}

/// Once his feet reach their mark the guide can turn toward the people working there.
#[unsafe(no_mangle)]
pub extern "C" fn guide_watch(world_x: f32) {
    SILVIO.with_borrow_mut(|actor| {
        let direction = world_x - actor.x;
        if direction.is_finite() && direction.abs() > 1.0
            && (actor.x - actor.target).abs() < 2.0 && actor.vx.abs() < 2.0 {
            actor.facing = direction.signum();
        }
    });
}

#[unsafe(no_mangle)]
pub extern "C" fn sole_height(person: u32, x: f32) -> f32 {
    if !x.is_finite() {return f32::NAN;}
    match person {
        0 => super::BODY.with_borrow(|a| a.sole_height(x)),
        1 => SILVIO.with_borrow(|a| a.sole_height(x)),
        _ => f32::NAN,
    }
}
