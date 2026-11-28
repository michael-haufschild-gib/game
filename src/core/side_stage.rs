//! A side stage contributes real fittings to the same physical room. Its
//! witness record travels independently; the primary machine owns the crossing.
use crate::core::props::{Point, Pose, Prop};
use crate::core::station::Station;

pub(crate) trait Fittings {
    fn count(&self) -> u32;
    fn prop(&self, id: u32) -> Option<Prop>;
    fn grab(&mut self, id: u32);
    fn drag(&mut self, p: Point);
    fn release(&mut self);
    fn cancel(&mut self);
    fn inspect(&mut self, id: u32);
    fn tick(&mut self, _dt: f32) {}
}
struct RoomWithBench {
    main: Box<dyn Station>,
    side: Box<dyn Fittings>,
    side_in_hand: Option<bool>,
}
pub(crate) fn beside(main: Box<dyn Station>, side: impl Fittings + 'static) -> Box<dyn Station> {
    Box::new(RoomWithBench {
        main,
        side: Box::new(side),
        side_in_hand: None,
    })
}
impl Station for RoomWithBench {
    fn count(&self) -> u32 {
        self.main.count() + self.side.count()
    }
    fn prop(&self, id: u32) -> Option<Prop> {
        if let Some(i) = id.checked_sub(self.main.count()) {
            self.side.prop(i)
        } else {
            self.main.prop(id)
        }
    }
    fn tick(&mut self, dt: f32) {
        self.main.tick(dt);
        self.side.tick(dt);
    }
    fn grab(&mut self, id: i32) {
        if self.side_in_hand.is_some() {
            return;
        }
        let Ok(key) = u32::try_from(id) else { return };
        let offset = key.checked_sub(self.main.count());
        if let Some(i) = offset {
            self.side.grab(i);
        } else {
            self.main.grab(id);
        }
        if self.prop(key).is_some_and(|p| p.pose == Pose::Held) {
            self.side_in_hand = Some(offset.is_some());
        }
    }
    fn drag(&mut self, p: Point) {
        match self.side_in_hand {
            Some(true) => self.side.drag(p),
            Some(false) => self.main.drag(p),
            None => {}
        }
    }
    fn release(&mut self) {
        match self.side_in_hand.take() {
            Some(true) => self.side.release(),
            Some(false) => self.main.release(),
            None => {}
        }
    }
    fn cancel(&mut self) {
        match self.side_in_hand.take() {
            Some(true) => self.side.cancel(),
            Some(false) => self.main.cancel(),
            None => {}
        }
    }
    fn inspect(&mut self, id: i32) {
        if self.side_in_hand.is_some() {
            return;
        }
        let Ok(key) = u32::try_from(id) else { return };
        if let Some(i) = key.checked_sub(self.main.count()) {
            self.side.inspect(i);
        } else {
            self.main.inspect(id);
        }
    }
    fn meter(&self, f: u32) -> f32 {
        self.main.meter(f)
    }
    fn saved(&self, f: usize) -> f32 {
        self.main.saved(f)
    }
}
