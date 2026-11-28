//! A cook's machine handles its material constraints. The surrounding stage
//! retains the one-finger gesture and commits it only on release.
use crate::core::props::{Point, Prop};
use crate::core::rig::Grip;
use crate::core::station::{Scene, Station};

pub(super) trait Kitchen: Default + 'static {
    const PROPS: u32;
    const HANDLES: u32;
    const FIELDS: usize;
    fn item(&self, id: u32, hand: &Grip) -> Option<Prop>;
    fn drop_at(&mut self, id: u32, at: Point);
    fn touch(&mut self, id: i32);
    fn tick(&mut self, _dt: f32, _hand: &Grip) {}
    fn meter(&self, field: u32, hand: &Grip) -> f32;
    fn saved(&self, field: usize) -> f32;
    fn restore(data: &[f32]) -> Option<Self>;
}

#[derive(Default)]
struct Stage<D> {
    kitchen: D,
    hand: Grip,
}

impl<D: Kitchen> Station for Stage<D> {
    fn count(&self) -> u32 {
        D::PROPS
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        self.kitchen
            .item(id, &self.hand)
            .map(|p| self.hand.constrained(id, p))
    }
    fn grab(&mut self, id: i32) {
        if (0..D::HANDLES).contains(&(id as u32)) {
            self.hand.grab(id, self.prop(id as u32));
        }
    }
    fn drag(&mut self, at: Point) {
        self.hand.move_to(at);
    }
    fn release(&mut self) {
        if let Some((id, at)) = self.hand.take() {
            self.kitchen.drop_at(id, at);
        }
    }
    fn cancel(&mut self) {
        self.hand.take();
    }
    fn inspect(&mut self, id: i32) {
        if self.hand.idle()
            && let Ok(key) = u32::try_from(id)
            && self.prop(key).is_some_and(|p| p.visible && p.interactive)
        {
            self.kitchen.touch(id);
        }
    }
    fn tick(&mut self, dt: f32) {
        self.kitchen.tick(dt, &self.hand);
    }
    fn meter(&self, field: u32) -> f32 {
        self.kitchen.meter(field, &self.hand)
    }
    fn saved(&self, field: usize) -> f32 {
        self.kitchen.saved(field)
    }
}

pub(super) const fn scene<D: Kitchen>() -> Scene {
    Scene {
        start: || Box::new(Stage::<D>::default()),
        load: |data| {
            Some(Box::new(Stage {
                kitchen: D::restore(data)?,
                hand: Grip::default(),
            }))
        },
        fields: D::FIELDS,
    }
}

pub(super) fn at(hand: &Grip, id: u32, rest: Point) -> Point {
    hand.at(id).unwrap_or(rest)
}

pub(super) fn scalar(values: &[f32], index: usize) -> f32 {
    values.get(index).copied().unwrap_or(0.0)
}
