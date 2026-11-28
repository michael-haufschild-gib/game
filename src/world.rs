//! Selecting a machine moves its live state into the foreground. Nearby scenery
//! can select and sample another machine without reconstructing either one.
use crate::station::{LIMBO, Scene, Station};
use std::cell::RefCell;

pub(crate) struct Room {
    id: usize,
    pub(crate) fields: usize,
    pub(crate) station: Box<dyn Station>,
    pub(crate) remainder: f32,
}

impl Room {
    pub(crate) fn new(id: usize, fields: usize, station: Box<dyn Station>) -> Self {
        let station=crate::promptwalk::attach(id,station);
        let station=crate::reliefseat::attach(id,station);
        let station=crate::hearing::attach(id,station);
        let station=crate::curtaincall::attach(id,station);
        let station=crate::backcourt::attach(id,station);
        let station=crate::daylight::attach(id,station);
        let station=crate::ashboard::attach(id,station);
        let station=crate::paytube::attach(id,station);
        let station=crate::hungry::attach(id,station);
        let station=crate::peepshow::attach(id,station);
        let station=crate::scullery::attach(id,station);
        let station=crate::supper::attach(id,station);
        let station=crate::windwalk::attach(id,station);
        let station=crate::wicket::attach(id,station);
        let station=crate::woodland::attach(id,station);
        let station=crate::understudy::attach(id,station);
        let station=crate::breakwater::attach(id,station);
        let station=crate::resonance::attach(id,crate::household::attach(id,station));
        let station=crate::ashwood::attach(id,station);
        let station=crate::two_doors::attach(id,station);
        let station=crate::chairlight::attach(id,station);
        let station=crate::gunwale::attach(id,station);
        let station=crate::truckle::attach(id,station);
        let station=crate::icehands::attach(id,station);
        Self {
            id,
            fields,
            station: crate::roofseam::attach(id,crate::last_shirt::attach(id,station)),
            remainder: 0.0,
        }
    }
}

pub(crate) struct World {
    pub(crate) active: Room,
    parked: Vec<Option<Room>>,
}

impl World {
    pub(crate) fn retained(&self, id: usize) -> Option<&dyn Station> {
        if self.active.id == id {
            return Some(&*self.active.station);
        }
        Some(&*self.parked.get(id)?.as_ref()?.station)
    }
    fn new() -> Self {
        Self {
            active: Room::new(0, LIMBO[0].fields, (LIMBO[0].start)()),
            parked: Vec::new(),
        }
    }

    pub(crate) fn replace(&mut self, room: Room) {
        let new_id = room.id;
        let old = std::mem::replace(&mut self.active, room);
        if new_id == old.id {
            return;
        }
        // A checkpoint can replace an already parked room. Drop that old
        // copy before parking the departing room in its own slot.
        if let Some(stale) = self.parked.get_mut(new_id) {
            *stale = None;
        }
        let old_id = old.id;
        if old_id >= self.parked.len() {
            self.parked.resize_with(old_id + 1, || None);
        }
        self.parked[old_id] = Some(old);
    }

    pub(crate) fn visit(&mut self, id: usize, definition: &Scene) {
        if self.active.id == id {
            return;
        }
        let next = self
            .parked
            .get_mut(id)
            .and_then(Option::take)
            .unwrap_or_else(|| Room::new(id, definition.fields, (definition.start)()));
        self.replace(next);
    }
}

thread_local! { pub(crate) static WORLD: RefCell<World> = RefCell::new(World::new()); }
