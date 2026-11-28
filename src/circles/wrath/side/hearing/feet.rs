//! Three people walking on the theatre's ordinary stairs and the retained petition deck.
use crate::circles::wrath::side::hearing::boat::{BASE, HALF};
use crate::physics::traverse::{Actor, advance_body, field};
use std::cell::RefCell;
const END: f32 = 32. * 960. + 802.;
const AT: [f32; 3] = [222., 737., 913.];
pub(crate) const WIDTH: usize = 18;
fn cast() -> [Actor; 3] {
    std::array::from_fn(|i| Actor::new(BASE + AT[i], END))
}
thread_local! {static FOLK:RefCell<[Actor;3]>=RefCell::new(cast());}
pub(crate) fn reset() {
    FOLK.replace(cast());
}
pub(crate) fn from_wrist(x: f32, y: f32) {
    FOLK.with_borrow_mut(|a| {
        a[0] = Actor::new(x, END);
        a[0].restore_height(y);
    });
}
pub(crate) fn advance(dt: f32, marks: [f32; 3]) {
    FOLK.with_borrow_mut(|bodies| {
        for (p, mark) in bodies.iter_mut().zip(marks) {
            let wanted = BASE + mark;
            p.target = wanted;
            p.target_y = crate::physics::traverse::working_floor(30, mark);
            p.pace = u32::from((wanted - p.x).abs() > 200.);
            advance_body(p, dt);
        }
    });
}
pub(crate) fn get(i: usize, f: u32) -> f32 {
    FOLK.with_borrow(|a| a.get(i).map_or(0., |p| field(p, f)))
}
pub(crate) fn x(i: usize) -> f32 {
    get(i, 0) - BASE
}
pub(crate) fn on(i: usize) -> bool {
    get(i, 11) == 31.
}
pub(crate) fn at(i: usize, mark: f32, rider: bool) -> bool {
    (x(i) - mark).abs() < 3.5 && on(i) == rider
}
pub(crate) fn weight(keel: f32) -> (f32, f32) {
    let weights = [0.83, 0.41, 0.78];
    let mut sum = 0.;
    let mut torque = 0.;
    for (i, weight) in weights.into_iter().enumerate() {
        if on(i) {
            sum += weight;
            torque += weight * (x(i) - keel).clamp(-HALF, HALF);
        }
    }
    (sum, torque)
}
pub(crate) fn saved(i: usize) -> f32 {
    let p = i / 6;
    let k = i % 6;
    if k == 5 && on(p) && [5., 6.].contains(&get(p, 4)) {
        return -31.;
    }
    get(p, [12, 13, 2, 3, 5, 11][k])
}
pub(crate) fn valid(c: &[f32]) -> bool {
    c.chunks_exact(6).all(|p| {
        (BASE + 140. ..=END).contains(&p[0])
            && (170. ..=520.).contains(&p[1])
            && p[2].abs() <= 205.
            && p[3].abs() <= 420.
            && p[4].abs() == 1.
            && [0., 31., -31.].contains(&p[5])
    })
}
pub(crate) fn load(data: &[f32]) {
    FOLK.with_borrow_mut(|bodies| {
        for (p, frame) in bodies.iter_mut().zip(data.chunks_exact(6)) {
            *p = Actor::new(frame[0], END);
            p.restore_surface(frame[1], Some(frame[5].abs() as u32));
            p.vx = frame[2];
            p.vy = frame[3];
            p.facing = frame[4];
            let legacy_rail = frame[5] == 31. && p.riding.is_none();
            if frame[5] < 0. || legacy_rail {
                crate::physics::traverse::resume_rail(p, frame[1], frame[4], 31, frame[3]);
            }
        }
    });
}
