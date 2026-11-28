use super::ward::{Ward, HATCH, POCKET, SCREEN, START};
pub(super) const N: usize = 12;
pub(super) fn values(s: &Ward) -> [f32; N] {
    [f32::from(s.invited), s.x, s.purchase, s.speed, s.transfer, s.tea, s.splash,
        s.recoil, f32::from(s.route), s.resting, s.answering, f32::from(s.calls)]
}
fn integer(v: f32, max: u8) -> Option<u8> {
    (v.fract() == 0. && (0. ..=f32::from(max)).contains(&v)).then_some(v as u8)
}
pub(super) fn read(a: [f32; N], frontier: u32) -> Option<Ward> {
    if frontier < 45 || !a.iter().all(|x| x.is_finite()) { return None; }
    let s = Ward { invited: integer(a[0], 1)? != 0, x: a[1], purchase: a[2], speed: a[3],
        transfer: a[4], tea: a[5], splash: a[6], recoil: a[7], route: integer(a[8], 2)?,
        resting: a[9], answering: a[10], calls: integer(a[11], 255)?, ..Ward::default() };
    let fractions = [s.transfer,s.splash,s.resting,s.answering].iter().all(|v| (0. ..=1.).contains(v));
    let on_rails = (START-0.8..=SCREEN+0.8).contains(&s.x) && (START-0.8..=SCREEN+0.8).contains(&s.purchase);
    if !fractions || !on_rails || s.speed.abs() > 65. || !(0.07 ..=0.88).contains(&s.tea) { return None; }
    valid(&s, frontier).then_some(s)
}
fn valid(s: &Ward, frontier: u32) -> bool {
    if !s.invited { return values(s) == values(&Ward::default()); }
    let was_west = frontier >= 46 || (s.x <= HATCH + 0.8 && s.purchase <= HATCH+0.8);
    let step = s.transfer == 1. || s.x <= POCKET + 9. || s.recoil == 1.;
    let tether = s.recoil == 0. || (s.recoil == 1. && s.route == 0 && s.purchase == START && s.tea < 0.88);
    let berth = if s.route == 1 { HATCH } else { SCREEN };
    let dock = s.route == 0 || (s.transfer == 1. && s.recoil == 0. && s.purchase == berth && (s.x-berth).abs()<3.);
    let calls = s.calls == 0 || s.resting == 1.;
    let service = s.route > 0 || (s.resting == 0. && s.answering == 0. && s.calls == 0);
    was_west && step && tether && dock && calls && service && (s.answering == 0. || s.calls > 0)
}
