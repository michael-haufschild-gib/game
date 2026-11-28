use super::boat::Hull;
#[derive(Clone, Copy)]
pub(super) struct Eye {
    pub(super) x: f32,
    z: f32,
}
impl Eye {
    pub(super) const fn at(x: f32, z: f32) -> Self {
        Self { x, z }
    }
}
pub(super) const OFFICER: Eye = Eye::at(866., 104.);
pub(super) const LOW: Eye = Eye::at(1038., 0.);
pub(super) const WEST: Eye = Eye::at(762., 3.);
pub(super) const EAST: Eye = Eye::at(944., 0.);
pub(super) fn mask(eye: Eye, mark: Eye, hull: Hull) -> f32 {
    let depth = 35.;
    if (eye.z - depth) * (mark.z - depth) >= 0. {
        return 0.;
    }
    let fraction = (depth - eye.z) / (mark.z - eye.z);
    let ray = eye.x + fraction * (mark.x - eye.x);
    let half = 19. * hull.yaw().cos().abs() + 5.;
    ((half + 4. - (ray - hull.hood()).abs()) / 8.).clamp(0., 1.)
}
pub(super) fn audience(hull: Hull, route: u8, chair: f32) -> [f32; 2] {
    if route == 1 {
        let mouth = Eye::at(hull.x + 15., 54.);
        return [WEST, EAST].map(|e| {
            let slot = 888. + (chair - 0.17) * 162.;
            let aperture = (1. - (mouth.x - slot).abs() / 44.).clamp(0., 1.);
            aperture * (1. - mask(e, mouth, hull))
        });
    }
    let berth = 884. + (chair - 0.83) * 182.;
    let aperture = (1. - (hull.x - berth).abs() / 46.).clamp(0., 1.);
    [-19., 15.].map(|offset| aperture * (1. - mask(Eye::at(hull.x + offset, 56.), LOW, hull)))
}
