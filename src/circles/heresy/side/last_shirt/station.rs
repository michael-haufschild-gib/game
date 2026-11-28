use super::{
    LAUNDRY,
    washing::{Washing, hand},
};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};

struct Line(usize);
fn kinds(scene: usize) -> &'static [u16] {
    match scene {
        37 | 38 => &[3500],
        39 => &[3500, 3501, 3502, 3503],
        56 => &[3504, 3505],
        _ => &[],
    }
}
pub(crate) fn attach(scene: usize, base: Box<dyn Station>) -> Box<dyn Station> {
    if kinds(scene).is_empty() {
        base
    } else {
        beside(base, Line(scene))
    }
}
fn fitting(w: &Washing, k: u16) -> (Point, bool, Option<Handle>) {
    match k {
        3500 => (w.cuff, !w.sink, Some(Handle::Touch)),
        3501 => (w.collar(), w.sink && w.route == 0, Some(Handle::Loose)),
        3502 | 3503 => (w.dock(usize::from(k - 3502)), w.sink && w.route == 0, None),
        _ => {
            let route = (k - 3503) as u8;
            let x = if route == 1 { 748. } else { 729. };
            let active = w.route == route && w.fit == 1.;
            (
                Point::new(56. * 960. + x, 391.),
                active,
                (w.visits < 2 && w.work == 0.).then_some(Handle::Touch),
            )
        }
    }
}
impl Fittings for Line {
    fn count(&self) -> u32 {
        kinds(self.0).len() as u32
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        let k = *kinds(self.0).get(id as usize)?;
        Some(LAUNDRY.with_borrow(|w| {
            let (at, shown, handle) = fitting(w, k);
            let origin = self.0 as f32 * 960.;
            let visible = w.visible && shown && (origin..origin + 960.).contains(&at.x);
            let mut prop = Prop::material(
                k,
                Point::new(at.x - origin, at.y),
                false,
                visible && handle.is_some(),
            );
            prop.visible = visible;
            prop.handle = handle;
            if k == 3501 && w.draft.is_some() {
                prop.pose = Pose::Held;
            }
            prop
        }))
    }
    fn grab(&mut self, id: u32) {
        if self.0 == 39
            && kinds(self.0).get(id as usize) == Some(&3501)
            && self.prop(id).is_some_and(|p| p.interactive)
        {
            LAUNDRY.with_borrow_mut(|w| w.draft = Some(w.collar()));
        }
    }
    fn drag(&mut self, p: Point) {
        LAUNDRY.with_borrow_mut(|w| {
            if let Some(d) = &mut w.draft
                && p.valid()
            {
                let x = p.x.clamp(24., 148.);
                let floor = crate::physics::traverse::working_floor(self.0 as u32, x);
                *d = Point::new(self.0 as f32 * 960. + x, p.y.clamp(338., floor - 3.));
            }
        });
    }
    fn release(&mut self) {
        LAUNDRY.with_borrow_mut(Washing::present);
    }
    fn cancel(&mut self) {
        LAUNDRY.with_borrow_mut(|w| {
            w.draft = None;
            w.settle = 1.5;
        });
    }
    fn inspect(&mut self, id: u32) {
        if !self.prop(id).is_some_and(|p| p.interactive) {
            return;
        }
        match kinds(self.0).get(id as usize) {
            Some(3500) => LAUNDRY.with_borrow_mut(Washing::pinch),
            Some(k @ (3504 | 3505)) => LAUNDRY.with_borrow_mut(|w| {
                if hand().distance(fitting(w, *k).0) < 65. {
                    w.use_at_ice();
                }
            }),
            _ => {}
        }
    }
}
