use crate::core::props::Point;
pub(super) const ORIGIN: f32 = 38. * 960.;
pub(super) const FAR: Point = Point::new(649., 389.);
pub(super) const OAK: f32 = 580.;
pub(super) const WEST: f32 = 405.;
pub(super) const EAST: f32 = 726.;
pub(super) const HOME: f32 = 698.;

pub(super) fn ray(eye: Point) -> Option<f32> {
    let span = FAR.x - eye.x;
    if span <= 0. || eye.x >= OAK {
        return None;
    }
    Some(eye.y + (FAR.y - eye.y) * (OAK - eye.x) / span)
}
pub(super) fn edge(load: f32, keeper: f32) -> (f32, f32) {
    let top = 309. + 50. * (load / 5.4).clamp(0., 1.) * (1. - keeper);
    (top, top + 22.)
}
pub(super) fn passes(eye: Point, load: f32, keeper: f32) -> bool {
    let (top, bottom) = edge(load, keeper);
    ray(eye).is_none_or(|hit| hit < top - 0.5 || hit > bottom + 0.5)
}
pub(super) const BELOW: f32 = 486.;
pub(super) fn slope(x: f32) -> Option<(f32, f32, f32, f32)> {
    if (WEST..507.).contains(&x) {
        return Some((WEST, 507., 423., BELOW));
    }
    if (507. ..641.).contains(&x) {
        return Some((507., 641., BELOW, BELOW));
    }
    (641. ..EAST)
        .contains(&x)
        .then_some((641., EAST, BELOW, 423.))
}
