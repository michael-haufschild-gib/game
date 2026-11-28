//! Perpendicular arms are measured in stage pixels. Both hinges turn with
//! gravity, so its common factor cancels in the chain's angular response.
pub(crate) const WEST: f32 = 291.;
pub(crate) const JOINT: f32 = 584.;
pub(crate) const EAST: f32 = 709.;
pub(crate) const PIVOT: f32 = 489.;
pub(crate) const LEVEL: f32 = 397.;
pub(crate) const HEEL: f32 = 322.;

pub(crate) fn angle_y(x: f32, angle: f32, pivot: f32) -> f32 {
    LEVEL + (x - pivot) * angle.tan()
}

pub(super) fn loads(cart: f32, bank: f32, bodies: [Option<f32>; 2]) -> [f32; 2] {
    let mut moments = [6200. + 52. * (405. - 112. * bank - PIVOT), -3100.];
    for (x, mass) in [
        (Some(cart - 20.), 34.),
        (Some(cart + 20.), 34.),
        (bodies[0], 58.),
        (bodies[1], 79.),
    ] {
        let Some(x) = x else { continue };
        if (WEST..JOINT).contains(&x) {
            moments[0] += mass * (x - PIVOT);
        } else if (JOINT..=EAST).contains(&x) {
            moments[1] += mass * (x - EAST);
        }
    }
    moments
}

pub(super) fn settle(current: &mut f32, goal: f32, dt: f32) {
    *current += (goal - *current) * (dt * 4.).min(1.);
}
