use super::forme::{FATE_X, PRESENCE_X};
use super::street::{HOUSES, ROWS, Street};
use crate::core::props::{Handle, Point, Prop};
const fn p(x: f32, y: f32) -> Point {
    Point::new(x, y)
}
pub(super) fn kinds(scene: usize) -> &'static [u16] {
    match scene {
        53 => &[3200, 3201, 3202, 3216, 3231],
        54 => &[
            3203, 3204, 3205, 3217, 3206, 3207, 3208, 3209, 3210, 3211, 3212, 3213, 3214, 3215,
            3218, 3219, 3232,
        ],
        60 => &[3220, 3221, 3222, 3223, 3224, 3225, 3226, 3227, 3228, 3229],
        63 => &[3230],
        _ => &[],
    }
}
pub(super) fn mark_at(i: usize) -> Point {
    p(HOUSES[i] + if i == 0 { -10. } else { 11. }, 373.)
}
fn street_point(k: u16, s: Street) -> Point {
    if k <= 3205 {
        let i = usize::from((k - 3200) / 3);
        let x = HOUSES[i];
        return match (k - 3200) % 3 {
            0 => p(x - 20. + 40. * s.fold[i], 342.),
            1 => p(x + if i == 0 { -37. } else { 38. }, 395.),
            _ => mark_at(i),
        };
    }
    match k {
        3206 => p(s.support, 400.),
        3207 => p(757. + 79. * s.peel, 348.),
        3208 => p(s.press_x(0), 366.),
        3209 => p(s.press_x(1), 383.),
        3210 => p(900., 347.),
        3211 => p(776., 394.),
        3212 => p(903., 404.),
        3213 => p(849. + 8. * f32::from(s.day), 357.),
        3214 => p(922., 372.),
        3215 => p(817., 375.),
        3216 => p(872., 390.),
        3217 => p(82., 386.),
        3218 => p(795., 409.),
        _ => p(894., 335.),
    }
}
fn forme_point(k: u16, s: Street) -> Point {
    match k {
        3220 | 3221 => {
            let i = usize::from(k - 3220);
            if s.lines & (1 << i) != 0 {
                p(PRESENCE_X, ROWS[i])
            } else {
                p(49. + 23. * i as f32, 405.)
            }
        }
        3222 => p(117., 399.),
        3223 => p(151., 399.),
        3224 => p(FATE_X, ROWS[0]),
        3225 => p(FATE_X, ROWS[1]),
        3226 => p(189., 392.),
        3227 => p(193., 348.),
        3228 => p(PRESENCE_X, ROWS[0]),
        3229 => p(PRESENCE_X, ROWS[1]),
        _ => p(690., 366.),
    }
}
fn shown(k: u16, s: Street) -> bool {
    match k {
        3200..=3206 | 3216 | 3217 => true,
        3207 => s.peel < 1.,
        3208..=3210 => s.peel >= 1.,
        3211 | 3212 => s.joined,
        3213 | 3214 | 3219 => s.route == 2,
        3215 => s.route == 1 && !s.carried && s.posts == 0,
        3218 => s.joined,
        3220..=3229 => s.resolved && s.certificates,
        3230 => s.sealed,
        3231 | 3232 => s.carried && s.posts == 0,
        _ => false,
    }
}
fn handle(k: u16, s: Street) -> Option<Handle> {
    let h = match k {
        3200 | 3203 => Handle::Rail,
        3201 | 3204 => Handle::Loose,
        3206 | 3207 if s.ready_at_bench() && s.peel < 1. => Handle::Rail,
        3206 | 3207 if s.peel < 1. => Handle::Touch,
        3208 | 3209 if !s.joined => Handle::Rail,
        3211 | 3212 if !s.resolved && s.posts == 0 && !s.clipped && !s.carried => Handle::Touch,
        3213 if !s.resolved => Handle::Rail,
        3214 | 3219 if !s.resolved => Handle::Touch,
        3220..=3223 | 3226 if !s.sealed => Handle::Loose,
        3202 | 3205 | 3210 | 3215..=3218 | 3227 | 3230..=3232 => Handle::Touch,
        _ => return None,
    };
    Some(h)
}
pub(super) fn prop(k: u16, s: Street) -> Prop {
    let at = if k >= 3231 {
        p(if k == 3231 { 903. } else { 113. }, 372.)
    } else if k < 3220 {
        street_point(k, s)
    } else {
        forme_point(k, s)
    };
    let h = handle(k, s);
    let visible = shown(k, s);
    let printed = k == 3227 && (s.trial != 0 || s.sealed || s.failure == 6);
    let mut obj = Prop::material(k, at, printed, visible && h.is_some());
    obj.visible = visible;
    obj.handle = h;
    obj
}
