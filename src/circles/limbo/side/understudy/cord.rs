use crate::core::props::Point;

pub(super) const FEED: Point = Point::new(846., 442.);
pub(super) const EYE: Point = Point::new(934., 451.);
pub(super) const LOOSE: Point = Point::new(878., 456.);
pub(super) const NEAR: Point = Point::new(877., 435.);
pub(super) const FAR: Point = Point::new(913., 435.);
pub(super) const HEEL: Point = Point::new(896., 469.);
const IRON: [Point; 4] = [
    Point::new(881., 453.),
    Point::new(887., 468.),
    Point::new(905., 468.),
    Point::new(913., 455.),
];
pub(super) fn contact(p: Point) -> u8 {
    if p.distance(HEEL) <= 13. {
        return 3;
    }
    if p.distance(NEAR) <= 10. {
        return 1;
    }
    if p.distance(FAR) <= 10. {
        return 2;
    }
    0
}
pub(super) fn points(course: u8) -> &'static [Point] {
    match course {
        1 => std::slice::from_ref(&NEAR),
        2 => std::slice::from_ref(&FAR),
        3 => &IRON,
        _ => &[],
    }
}
pub(super) fn slack_end(course: u8) -> Point {
    match course {
        1 => Point::new(873., 449.),
        2 => Point::new(925., 445.),
        3 => Point::new(914., 472.),
        _ => LOOSE,
    }
}
pub(super) fn pay(course: u8, end: Point) -> f32 {
    let mut length = 0.;
    let mut last = FEED;
    for &bend in points(course) {
        length += last.distance(bend);
        last = bend;
    }
    (length + last.distance(end) - 93.).max(0.)
}
pub(super) const TAKE: f32 = 12.;
