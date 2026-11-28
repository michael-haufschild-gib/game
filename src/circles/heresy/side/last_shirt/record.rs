use super::washing::{HOME, MAX, SINK, Washing};
use crate::core::checkpoint::slot;
pub(super) const WIDTH: usize = 21;
pub(super) fn value(w: &Washing, i: usize) -> f32 {
    if i == 20 {
        return w.open;
    }
    if i == 18 || i == 19 {
        let end = if w.draft.is_some() {
            w.rest_collar()
        } else {
            w.cuff
        };
        return if i == 18 { end.x } else { end.y };
    }
    let states = [
        f32::from(w.joined),
        f32::from(w.sink),
        w.route.into(),
        w.fit,
        w.visits.into(),
        w.work,
    ];
    if i < 6 {
        return states[i];
    }
    let Some(body) = w.bodies.get((i - 6) / 6) else {
        return 0.;
    };
    body.read([0, 1, 5, 4, 3, 15][(i - 6) % 6])
}
fn provenance(v: &[f32; WIDTH], frontier: u32) -> Option<(bool, bool, u8, u8)> {
    let carry = slot(v[0], 1)? == 1;
    let sink = slot(v[1], 1)? == 1;
    let route = slot(v[2], 2)?;
    let visits = slot(v[4], 2)?;
    if ![v[3], v[5]].iter().all(|f| (0. ..=1.).contains(f)) {
        return None;
    }
    if (carry && sink) || (route > 0 && !sink) || (route == 0 && v[3] > 0.) {
        return None;
    }
    if (visits > 0 || v[5] > 0.) && (frontier < 56 || v[3] != 1.) {
        return None;
    }
    if (sink && frontier < 39) || (visits == 2 && v[5] > 0.) {
        return None;
    }
    Some((carry, sink, route, visits))
}
pub(super) fn decode(v: [f32; WIDTH], frontier: u32) -> Option<Washing> {
    if !super::returned() || frontier < 37 || v.iter().any(|f| !f.is_finite()) {
        return None;
    }
    let (carry, sink, route, visits) = provenance(&v, frontier)?;
    if !(0. ..=1.).contains(&v[20]) || (sink && v[20] != 1.) {
        return None;
    }
    let mut w = Washing::new();
    for (i, b) in w.bodies.iter_mut().enumerate() {
        let row = &v[6 + i * 6..12 + i * 6];
        if !(HOME[i]..=SINK[i] + 0.1).contains(&row[0]) || row[0] >= (frontier + 1) as f32 * 960. {
            return None;
        }
        if sink && (row[0] - SINK[i]).abs() > 1.1 {
            return None;
        }
        if !b.reopen(row, MAX) {
            return None;
        }
    }
    w.joined = carry;
    w.sink = sink;
    w.route = route;
    w.fit = v[3];
    w.visits = visits;
    w.work = v[5];
    let cuff = crate::core::props::Point::new(v[18], v[19]);
    if cuff.x >= (frontier + 1) as f32 * 960. {
        return None;
    }
    if (cuff.x - w.bodies[1].read(0)).abs() > 181. || !(286. ..=436.).contains(&cuff.y) {
        return None;
    }
    w.visible = true;
    w.cuff = cuff;
    w.open = v[20];
    w.settle = 1.5;
    w.spread(0.);
    Some(w)
}
