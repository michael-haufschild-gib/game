//! Before they meet the two sides of the new work, both singers use the same
//! feet, hand reach and lower catch-net as the people who bring them the rope.
use super::{Actor, advance_body, field};
use crate::circles::lust::side::windwalk::returning;
use std::cell::RefCell;

const HOME: f32 = 10. * 960.;
const END: f32 = 13. * 960. + 265.;
const PAINTER: f32 = 11. * 960. + 255.;
const CUP: [f32; 3] = [HOME + 78., HOME + 239., PAINTER];
const BANK: [f32; 3] = [HOME + 841., 11. * 960. + 173., PAINTER];
const PIPE: [f32; 3] = [12. * 960. + 86., 12. * 960. + 235., PAINTER];

fn marks(mara: f32, frontier: u32) -> [f32; 3] {
    if frontier >= 12 && mara > 11. * 960. + 575. {
        return PIPE;
    }
    if frontier >= 11 && mara > HOME + 666. {
        return BANK;
    }
    CUP
}
fn at_return(mara: f32, frontier: u32) -> bool {
    frontier >= 13 && mara > 12. * 960. + 612. && returning::car().is_some()
}
fn mark(i: usize, mara: f32, aboard: bool, frontier: u32) -> f32 {
    if at_return(mara, frontier) {
        return returning::mark(i, aboard).unwrap_or(PAINTER);
    }
    marks(mara, frontier)[i]
}
fn aboard(p: &Actor) -> bool {
    p.riding.is_some_and(|deck| deck.scene == 13)
}
pub(crate) fn passenger_aboard(branch: u8) -> bool {
    branch != 0 && PAIR.with_borrow(|people| aboard(&people[returning::passenger(branch)]))
}
pub(crate) fn at_landing(branch: u8) -> bool {
    PAIR.with_borrow(|people| {
        let rider = &people[returning::passenger(branch)];
        (rider.x - returning::LANDING).abs() <= returning::HALF
            && aboard(rider)
            && (people[1].x - returning::WORLD - 174.).abs() < 4.
    })
}
fn start(mara: f32, frontier: u32) -> [Actor; 3] {
    std::array::from_fn(|i| Actor::new(mark(i, mara, false, frontier), END))
}
thread_local! {static PAIR:RefCell<[Actor;3]>=RefCell::new(start(HOME,0));}

#[unsafe(no_mangle)]
pub extern "C" fn windfolk_reset(mara: f32, frontier: u32) {
    if mara.is_finite() {
        PAIR.replace(start(mara, frontier));
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn windfolk_restore(person: usize, x: f32, y: f32, frontier: u32) -> u32 {
    if !(HOME + 40.0..=END).contains(&x) || !(135.0..=490.).contains(&y) {
        return 0;
    }
    if frontier < 11 && !CUP.get(person).is_some_and(|home| (home - x).abs() < 1.) {
        return 0;
    }
    if frontier >= 11 && x >= (frontier.saturating_add(1) as f32) * 960. {
        return 0;
    }
    PAIR.with_borrow_mut(|pair| {
        let Some(p) = pair.get_mut(person) else {
            return 0;
        };
        *p = Actor::new(x, END);
        p.restore_height(y);
        1
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn windfolk_step(dt: f32, mara: f32, frontier: u32) {
    if !dt.is_finite() || dt <= 0. || !mara.is_finite() {
        return;
    }
    PAIR.with_borrow_mut(|pair| {
        for (i, p) in pair.iter_mut().enumerate() {
            p.target = mark(i, mara, aboard(p), frontier);
            p.target_y = 359.;
            p.pace = 0;
            advance_body(p, dt);
            crate::circles::lust::side::windwalk::person(
                i + 2,
                p.riding.filter(|d| d.scene == 10).map(|_| p.x),
            );
        }
    });
    returning::receive();
}
#[unsafe(no_mangle)]
pub extern "C" fn windfolk_get(person: usize, f: u32) -> f32 {
    PAIR.with_borrow(|pair| pair.get(person).map_or(0., |p| field(p, f)))
}
