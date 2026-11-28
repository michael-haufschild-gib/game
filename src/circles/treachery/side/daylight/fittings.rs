use super::{STATE, paper::HOOK};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::station::Station,
};

pub(super) const WEST: u32 = 0;
pub(super) const EAST: u32 = 1;
pub(super) const RETURN: u32 = 2;
pub(super) const CORNER: u32 = 3;
pub(super) const CATCH: u32 = 4;
pub(super) const GLASS: u32 = 5;
pub(super) const COUNT: u32 = 6;
pub(super) const fn door(site: u32, key: u32) -> Point {
    match (site, key) {
        (61, WEST) => Point::new(245., 367.),
        (61, _) => Point::new(716., 370.),
        (62, WEST) => Point::new(256., 365.),
        _ => Point::new(755., 366.),
    }
}
pub(super) fn cord(cart: f32) -> Point {
    Point::new(374. + (cart - 332.) * 0.55, 403.)
}
pub(super) fn cart(x: f32, caught: bool) -> Point {
    let end = if caught { 591. } else { 523. };
    Point::new((332. + (x - 374.) / 0.55).clamp(332., end), 284.)
}
fn sill(site: u32) -> Point {
    if site == 61 {
        Point::new(333., 397.)
    } else {
        Point::new(465., 398.)
    }
}
pub(super) fn projected(site: u32, id: u32, held: Option<u32>, main: &dyn Station) -> Option<Prop> {
    let s = STATE.get();
    let inside = u32::from(s.side) == site;
    let fore = site == 61;
    let cold = s.cold || fore && main.meter(8) > 0.;
    let caught = fore && main.prop(4).is_some_and(|p| p.pose == Pose::Active);
    let (at, handle, available, visible) = match id {
        WEST | EAST => (door(site, id), Handle::Touch, true, fore || cold),
        RETURN => (
            cord(main.prop(0)?.at.x),
            Handle::Rail,
            !cold,
            inside && fore,
        ),
        CORNER => (
            s.paper.point(1., s.hand, caught),
            Handle::Loose,
            !cold,
            inside && fore && !cold,
        ),
        CATCH => (HOOK, Handle::Touch, false, inside && fore),
        GLASS => (sill(site), Handle::Touch, true, inside),
        _ => return None,
    };
    let mut p = Prop::material(
        2500 + id as u16,
        at,
        (id == CORNER && caught) || (id <= EAST && inside),
        available && visible,
    );
    p.pose = if held == Some(id) { Pose::Held } else { p.pose };
    p.visible = visible;
    p.handle = Some(handle);
    Some(p)
}
