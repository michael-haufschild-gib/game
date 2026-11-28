use super::{BATH, Point, p};

pub(super) const LIP: Point = p(553., 365.);
pub(super) const SEAM: Point = p(674., 391.);
const DEPTH: f32 = 5.;

fn desk_top(x: f32) -> f32 {
    395. - 2. * ((x - 377.) / 305.).clamp(0., 1.)
}

fn bath_bed(x: f32) -> f32 {
    396. - 2. * ((x - 397.) / 152.).clamp(0., 1.) - DEPTH
}

fn floor(x: f32) -> f32 {
    crate::physics::traverse::working_floor(51, x) - DEPTH
}

pub(super) fn in_water(at: Point) -> bool {
    // The folded toe overhangs the registered east lip. Under the trough
    // there is a dry underside; passing beneath it cannot replenish linen.
    let t = ((at.y - 352.) / 43.).clamp(0., 1.);
    let inside = at.x >= 393. + 4. * t && at.x <= 552. - 3. * t;
    (inside || at.distance(LIP) <= 4.) && at.y + DEPTH >= BATH && at.y <= bath_bed(at.x) + 0.01
}

pub(super) fn landed(at: Point) -> Point {
    if at.distance(super::leaf::CORNER) < 17. || at.distance(SEAM) < 12. { return SEAM; }
    if at.distance(LIP) <= 8. { return LIP; }
    let x = at.x;
    let y = if (397. ..=549.).contains(&x) {
        if at.y <= bath_bed(x) + DEPTH { bath_bed(x) } else { floor(x) }
    } else if (616. ..=680.).contains(&x) && at.y <= 384. {
        380. - DEPTH
    } else if (377. ..=682.).contains(&x) && at.y <= desk_top(x) + DEPTH {
        desk_top(x) - DEPTH
    } else {
        floor(x)
    };
    p(x, y)
}

pub(super) fn supported(at: Point) -> bool {
    if !(200. ..=760.).contains(&at.x) || !at.valid() { return false; }
    if at.distance(SEAM) < 0.01 || at.distance(LIP) < 0.01 { return true; }
    let level = |y: f32| (at.y - y).abs() < 0.01;
    if (397. ..=549.).contains(&at.x) { return level(bath_bed(at.x)) || level(floor(at.x)); }
    level(floor(at.x)) || ((377. ..=682.).contains(&at.x) && level(desk_top(at.x) - DEPTH))
        || ((616. ..=680.).contains(&at.x) && level(380. - DEPTH))
}
