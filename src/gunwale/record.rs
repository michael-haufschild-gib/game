use super::hull::{Hull, STROKE};

pub(super) const N: usize = 13;
pub(super) fn values(s: &Hull) -> [f32; N] {
    [
        f32::from(s.braced),
        f32::from(s.seen),
        f32::from(s.route),
        s.walking,
        s.after,
        s.water,
        s.slide,
        s.speed,
        s.heel,
        s.angular,
        s.wake,
        s.stroke,
        f32::from(s.count),
    ]
}
fn small(x: f32, max: u8) -> Option<u8> {
    (x.fract() == 0. && (0. ..=f32::from(max)).contains(&x)).then_some(x as u8)
}
pub(super) fn read(a: [f32; N], frontier: u32) -> Option<Hull> {
    if frontier < 32 || !a.iter().all(|n| n.is_finite()) {
        return None;
    }
    let s = Hull {
        braced: small(a[0], 1)? == 1,
        seen: small(a[1], 1)? == 1,
        route: small(a[2], 2)?,
        walking: a[3],
        after: a[4],
        water: a[5],
        slide: a[6],
        speed: a[7],
        heel: a[8],
        angular: a[9],
        wake: a[10],
        stroke: a[11],
        count: small(a[12], 255)?,
        ..Hull::default()
    };
    valid(&s, frontier).then_some(s)
}
fn valid(s: &Hull, frontier: u32) -> bool {
    let organic = [s.walking, s.after, s.water, s.wake]
        .into_iter()
        .all(|v| (0. ..=1.).contains(&v));
    let hull = (-18. ..=143.).contains(&s.slide)
        && s.speed.abs() <= 82.
        && s.heel.abs() <= 0.21
        && s.angular.abs() <= 0.7;
    let credible = (s.route == 0 || (s.seen && s.braced && s.walking > 0.97))
        && (s.route != 0 || (s.after == 0. && s.count == 0 && s.slide.abs() < 18.));
    let earned = (!s.seen || frontier >= 33)
        && (s.count == 0 || s.after == 1.)
        && (s.stroke == 0. || s.count > 0);
    organic && hull && credible && earned && (0. ..=STROKE).contains(&s.stroke)
}
