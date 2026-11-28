use super::meal::{HANDS, Meal, NOTCH, RAIL_Y};
use super::{HAND, MEAL};
use crate::{
    core::props::{Handle, Point, Pose, Prop},
    core::side_stage::{Fittings, beside},
    core::station::Station,
};
pub(crate) fn attach(scene: usize, machine: Box<dyn Station>) -> Box<dyn Station> {
    if scene == 16 {
        beside(machine, Service)
    } else {
        machine
    }
}
struct Service;
fn on_table(i: u32, r: Meal) -> Prop {
    let left_for_next = r.recipient != 0 && r.filled.get(i as usize).is_some_and(|v| *v > 0.);
    let p = match i {
        0 | 1 => r.portion(i as usize),
        2 => Point::new(719., RAIL_Y),
        3 => [Point::new(696., 397.), Point::new(658., 389.), NOTCH][usize::from(r.spoon_bay)],
        4 => NOTCH,
        5 | 6 => HANDS[(i - 5) as usize],
        _ => Point::new(0., 0.),
    };
    let free = match i {
        0 | 1 => r.recipient == 0 || left_for_next,
        3 => r.served && r.recipient == 0,
        5 | 6 => r.recipient == 0,
        _ => false,
    };
    let mut o = Prop::material(2800 + i as u16, p, false, free);
    o.handle = match i {
        0 | 1 if left_for_next => Some(Handle::Touch),
        0 | 1 | 3 => Some(Handle::Loose),
        5 | 6 => Some(Handle::Touch),
        _ => None,
    };
    o.visible = match i {
        0 | 1 => r.recipient == 0 || left_for_next,
        5 | 6 => r.recipient == 0,
        3 => r.served && (r.recipient == 0 || r.spoon > 0.),
        _ => true,
    };
    if let Some((k, at)) = HAND.get()
        && k == 2800 + i as u16
    {
        o.at = at;
        o.pose = Pose::Held;
    }
    o
}
impl Fittings for Service {
    fn count(&self) -> u32 {
        7
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        (id < 7).then(|| on_table(id, MEAL.get()))
    }
    fn grab(&mut self, id: u32) {
        if let Some(p) = self.prop(id)
            && p.interactive
            && p.handle == Some(Handle::Loose)
        {
            HAND.set(Some((2800 + id as u16, p.at)));
        }
    }
    fn drag(&mut self, at: Point) {
        if let Some((k, _)) = HAND.get()
            && at.valid()
        {
            HAND.set(Some((k, at)));
        }
    }
    fn release(&mut self) {
        if let Some((k, p)) = HAND.take() {
            let mut r = MEAL.get();
            r.place(k, p);
            MEAL.set(r);
        }
    }
    fn cancel(&mut self) {
        HAND.set(None);
    }
    fn inspect(&mut self, _: u32) {}
}
