//! Direct manipulation and transactional checkpoints for stage machinery.
pub(crate) use crate::core::props::Handle;
use crate::core::props::{Point, Prop};
use crate::core::rig::Grip;
use crate::core::station::{Scene, Station};
use std::borrow::Cow;

pub(crate) trait Work<const N: usize>: Clone + Default + 'static {
    const COUNT: u32;
    fn item(&self, id: u32) -> Option<Prop>;
    fn handle(&self, id: u32) -> Handle;
    fn move_to(&mut self, _id: u32, _at: Point) {}
    fn lift(&mut self, _id: u32) {}
    fn place(&mut self, _id: u32, _at: Point) {}
    fn touch(&mut self, id: u32);
    fn advance(&mut self, _dt: f32) {}
    fn meter(&self, field: u32) -> f32;
    // Most grips are a reversible experiment. Moving scenery can override
    // this to retain independent motion while unwinding just the held input.
    fn committed<'a>(&self, before: &'a Self) -> Cow<'a, Self> {
        Cow::Borrowed(before)
    }
    fn save(&self) -> [f32; N];
    fn saved_field(&self, before: Option<&Self>, field: usize) -> f32 {
        before
            .map_or_else(|| self.save(), |prior| self.committed(prior).save())
            .get(field)
            .copied()
            .unwrap_or(0.0)
    }
    fn read(data: [f32; N]) -> Option<Self>;
}

struct Machine<T> {
    work: T,
    before_grab: Option<T>,
    grip: Grip,
    hand: Option<u32>,
}

impl<T> Machine<T> {
    fn new(work: T) -> Self {
        Self {
            work,
            before_grab: None,
            grip: Grip::default(),
            hand: None,
        }
    }
}

struct Room<T, const N: usize>(Machine<T>);

impl<T: Work<N>, const N: usize> Station for Room<T, N> {
    fn count(&self) -> u32 {
        T::COUNT
    }

    fn prop(&self, id: u32) -> Option<Prop> {
        let machine = &self.0;
        let mut item = machine.work.item(id)?;
        let handle = machine.work.handle(id);
        item.handle = Some(handle);
        Some(match handle {
            Handle::Loose => machine.grip.show(id, item),
            _ => machine.grip.constrained(id, item),
        })
    }

    fn tick(&mut self, dt: f32) {
        self.0.work.advance(dt);
    }

    fn grab(&mut self, id: i32) {
        let machine = &mut self.0;
        let Ok(key) = u32::try_from(id) else { return };
        if machine.hand.is_some() || machine.work.handle(key) == Handle::Touch {
            return;
        }
        machine.grip.grab(id, machine.work.item(key));
        if machine.grip.at(key).is_some() {
            machine.before_grab = Some(machine.work.clone());
            machine.hand = Some(key);
            machine.work.lift(key);
        }
    }

    fn drag(&mut self, at: Point) {
        let machine = &mut self.0;
        machine.grip.move_to(at);
        if let Some(key) = machine.hand
            && let Some(point) = machine.grip.at(key)
        {
            machine.work.move_to(key, point);
        }
    }

    fn release(&mut self) {
        let machine = &mut self.0;
        if let Some((id, point)) = machine.grip.take() {
            machine.work.place(id, point);
        }
        machine.before_grab = None;
        machine.hand = None;
    }

    fn cancel(&mut self) {
        let machine = &mut self.0;
        machine.grip.take();
        if let Some(prior) = machine.before_grab.take() {
            machine.work = match machine.work.committed(&prior) {
                Cow::Borrowed(_) => prior,
                Cow::Owned(committed) => committed,
            };
        }
        machine.hand = None;
    }

    fn inspect(&mut self, id: i32) {
        if self.0.hand.is_none()
            && let Ok(key) = u32::try_from(id)
            && self.0.work.item(key).is_some_and(|item| item.interactive)
        {
            self.0.work.touch(key);
        }
    }

    fn meter(&self, field: u32) -> f32 {
        self.0.work.meter(field)
    }

    fn saved(&self, field: usize) -> f32 {
        self.0.work.saved_field(self.0.before_grab.as_ref(), field)
    }
}

pub(crate) const fn scene<T: Work<N>, const N: usize>() -> Scene {
    Scene {
        start: || Box::new(Room::<T, N>(Machine::new(T::default()))),
        load: |data| {
            Some(Box::new(Room::<T, N>(Machine::new(T::read(
                data.try_into().ok()?,
            )?))))
        },
        fields: N,
    }
}
