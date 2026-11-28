use crate::physics::traverse::{terrain, terrain_count};

pub(super) const ROOM: f32 = 960.;
pub(super) const ORIGIN: f32 = 42. * ROOM;
pub(super) const START: f32 = 673.;
pub(super) const LIP: f32 = 2. * ROOM + 754.;
pub(super) const LAST: f32 = 3. * ROOM + 45.;
pub(super) const LENGTH: f32 = 73.;

fn ramp(x: f32, from: f32, to: f32, a: f32, b: f32) -> f32 {
    a + (b - a) * ((x - from) / (to - from)).clamp(0., 1.)
}

pub(super) fn floor(x: f32) -> f32 {
    if x < 774. {
        return ramp(x, START, 774., 364.5, 423.);
    }
    let local = x - ROOM;
    if (746. ..774.).contains(&local) {
        return ramp(local, 746., 774., 423., 397.);
    }
    if (793. ..815.).contains(&local) {
        return ramp(local, 793., 815., 397., 374.);
    }
    let world = ORIGIN + x;
    let site = (world / ROOM).floor() as u32;
    for i in 0..terrain_count(site) {
        let kind = terrain(site, i, 0);
        let (a, b) = (terrain(site, i, 1), terrain(site, i, 2));
        if kind <= 2. && (a..b).contains(&world) {
            return ramp(world, a, b, terrain(site, i, 3), terrain(site, i, 4));
        }
    }
    423.
}

pub(super) fn step_towards(x: &mut f32, speed: &mut f32, to: f32, actor: f32, dt: f32) {
    let ahead = (actor - ORIGIN - *x).clamp(-200., 280.);
    let wanted = (62. + ahead * 0.16).min(((to - *x).max(0.) * 420.).sqrt());
    *speed += (wanted - *speed).clamp(-210. * dt, 145. * dt);
    *x = (*x + *speed * dt).min(to);
    if *x >= to {
        *speed = 0.;
    }
}

pub(super) fn cock(x: f32) -> f32 {
    let pitch = (floor(x + 8.) - floor(x - 8.)) / 16.;
    (-0.16 + pitch.atan() * 0.55).clamp(-0.60, 0.19)
}

pub(super) fn duck(x: f32) -> f32 {
    let world = ORIGIN + x;
    let scene = (world / ROOM).floor() as u32;
    for i in 0..terrain_count(scene) {
        if terrain(scene, i, 0) != 5. {
            continue;
        }
        let left = terrain(scene, i, 1);
        let right = terrain(scene, i, 2);
        let distance = (left - world).max(world - right).max(0.);
        let under = (1. - (distance - 23.).max(0.) / 25.).clamp(0., 1.);
        if under > 0. {
            let soffit = ramp(
                world,
                left,
                right,
                terrain(scene, i, 3),
                terrain(scene, i, 4),
            );
            return (soffit + 4. - (floor(x) - 73.)).max(0.) * under;
        }
    }
    0.
}
