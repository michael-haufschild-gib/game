//! The two neighbours come downstairs on the ordinary continuous collision path.
use crate::physics::traverse::{Actor, advance_body, field};
use std::cell::RefCell;
pub(crate) const BASE: f32 = 52. * 960.;
const END: f32 = BASE + 960. + 335.;
const HOME: [f32; 2] = [879., 953.];
const SHOP: [f32; 2] = [960. + 312., 960. + 173.];
pub(crate) const WIDTH: usize = 10;
fn pair() -> [Actor; 2] {
    HOME.map(|x| Actor::new(BASE + x, END))
}
thread_local! {static PEOPLE:RefCell<[Actor;2]>=RefCell::new(pair());}
pub(crate) fn reset() {
    PEOPLE.replace(pair());
}
pub(crate) fn step(dt: f32, signed: u8, striking: u8) {
    let marks = if signed == 3 {
        SHOP
    } else if striking == 2 {
        [923., HOME[1]]
    } else {
        HOME
    };
    PEOPLE.with_borrow_mut(|pair| {
        for (p, to) in pair.iter_mut().zip(marks) {
            p.target = BASE + to;
            p.target_y = crate::physics::traverse::working_floor(52, to);
            p.pace = 0;
            advance_body(p, dt);
        }
    });
}
pub(crate) fn at_rule(stroke: u8) -> bool {
    let mark = if stroke == 2 { 923. } else { HOME[0] };
    (read(0, 0) - BASE - mark).abs() < 2.5 && read(0, 2).abs() < 3.
}
pub(crate) fn read(i: usize, f: u32) -> f32 {
    PEOPLE.with_borrow(|pair| pair.get(i).map_or(0., |p| field(p, f)))
}
pub(crate) fn waiting(i: usize) -> bool {
    i < SHOP.len() && (read(i, 0) - BASE - SHOP[i]).abs() < 2. && read(i, 2).abs() < 3.
}
pub(crate) fn saved(i: usize) -> f32 {
    read(i / 5, [0, 1, 2, 3, 5][i % 5])
}
pub(crate) fn genuine(f: &[f32], signed: u8, striking: u8) -> bool {
    f.chunks_exact(5).zip(HOME).all(|(p, from)| {
        (BASE + from - 1. ..=END).contains(&p[0])
            && (210. ..=510.).contains(&p[1])
            && p[2].abs() <= 205.
            && p[3].abs() <= 427.
            && p[4].abs() == 1.
            && (signed == 3
                || p[0] == BASE + from
                || from == HOME[0] && (striking == 2 || signed & 2 != 0) && p[0] <= BASE + 925.)
    })
}
pub(crate) fn restore(f: &[f32]) {
    PEOPLE.with_borrow_mut(|pair| {
        for (p, a) in pair.iter_mut().zip(f.chunks_exact(5)) {
            *p = Actor::new(a[0], END);
            p.restore_height(a[1]);
            p.vx = a[2];
            p.vy = a[3];
            p.facing = a[4];
        }
    });
}
