//! Two independent hinged surfaces in Greed. Their fixed-point projections
//! and the crossing trolley use the same pivots and angles.
use super::{Deck, Passenger};
use crate::circles::greed::bridge::forces::{EAST, HEEL, JOINT, LEVEL, PIVOT, WEST, angle_y};
use crate::core::world::WORLD;
use crate::physics::traverse::Actor;
use std::cell::Cell;

const ORIGIN: f32 = 27. * 960.;
thread_local! {
    static CONTACTS:Cell<[Option<f32>;2]>=const{Cell::new([None;2])};
    static PREVIOUS:Cell<bool>=const{Cell::new(false)};
}
pub(crate) fn bodies() -> [Option<f32>; 2] {
    CONTACTS.get()
}
pub(crate) fn history() -> bool {
    PREVIOUS.get()
}
pub(super) fn contact(person: Passenger, body: &Actor) {
    let mut contacts = CONTACTS.get();
    contacts[person as usize] = body
        .riding
        .filter(|d| d.scene == 27)
        .map(|_| body.x - ORIGIN);
    CONTACTS.set(contacts);
}
#[unsafe(no_mangle)]
pub extern "C" fn bridge_previous_passage(earned: u32) {
    PREVIOUS.set(earned == 1);
}

#[unsafe(no_mangle)]
pub extern "C" fn bridge_heel() -> f32 {
    WORLD.with_borrow(|w| {
        w.retained(27)
            .filter(|s| s.meter(10) > 0.5)
            .map_or(0., |_| HEEL)
    })
}
pub(super) fn at(x: f32) -> Option<Deck> {
    let local = x - ORIGIN;
    if !(WEST..=EAST).contains(&local) {
        return None;
    }
    let (lo, hi, pivot, field) = if local < JOINT {
        (WEST, JOINT, PIVOT, 4)
    } else {
        (JOINT, EAST, EAST, 5)
    };
    let angle = WORLD.with_borrow(|w| w.retained(27).map_or(0., |s| s.meter(field)));
    let center = (lo + hi) * 0.5;
    let y = if angle == 0. {
        LEVEL
    } else {
        angle_y(center, angle, pivot)
    };
    Some(Deck {
        scene: 27,
        x: ORIGIN + center,
        y,
        half: (hi - lo) * 0.5,
        slope: angle.tan(),
        underway: false,
    })
}
