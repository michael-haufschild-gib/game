use crate::core::props::Point;
const BOOTHS: [usize; 6] = [7, 10, 12, 36, 54, 63];
pub(super) fn index(scene: usize) -> Option<usize> {
    BOOTHS.iter().position(|&s| s == scene)
}
pub(super) fn ear(scene: usize, port: usize) -> Point {
    let pair = match scene {
        7 => [(588., 335.), (755., 328.)],
        10 => [(85., 329.), (228., 329.)],
        12 => [(93., 295.), (224., 315.)],
        36 => [(268., 324.), (360., 352.)],
        54 => [(267., 351.), (388., 345.)],
        _ => [(95., 359.), (228., 344.)],
    };
    let (x, y) = pair[port];
    Point::new(x, y)
}
pub(super) fn point(x: f32, y: f32) -> Point {
    Point::new(x, y)
}
