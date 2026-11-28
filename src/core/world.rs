//! Selecting a machine moves its live state into the foreground. Nearby scenery
//! can select and sample another machine without reconstructing either one.
use crate::core::station::{Scene, Station};
use crate::circles::limbo::SCENES as LIMBO;
use std::cell::RefCell;

pub(crate) struct Room {
    id: usize,
    pub(crate) fields: usize,
    pub(crate) station: Box<dyn Station>,
    pub(crate) remainder: f32,
}

impl Room {
    pub(crate) fn new(id: usize, fields: usize, station: Box<dyn Station>) -> Self {
        let station=crate::circles::lust::side::promptwalk::attach(id,station);
        let station=crate::circles::greed::side::reliefseat::attach(id,station);
        let station=crate::circles::wrath::side::hearing::attach(id,station);
        let station=crate::circles::violence::side::curtaincall::attach(id,station);
        let station=crate::circles::fraud::side::backcourt::attach(id,station);
        let station=crate::circles::treachery::side::daylight::attach(id,station);
        let station=crate::circles::violence::side::ashboard::attach(id,station);
        let station=crate::circles::greed::side::paytube::attach(id,station);
        let station=crate::circles::gluttony::side::hungry::attach(id,station);
        let station=crate::circles::heresy::side::peepshow::attach(id,station);
        let station=crate::circles::gluttony::side::scullery::attach(id,station);
        let station=crate::arcs::supper::attach(id,station);
        let station=crate::circles::lust::side::windwalk::attach(id,station);
        let station=crate::circles::fraud::side::wicket::attach(id,station);
        let station=crate::circles::violence::side::woodland::attach(id,station);
        let station=crate::circles::limbo::side::understudy::attach(id,station);
        let station=crate::circles::treachery::side::breakwater::attach(id,station);
        let station=crate::arcs::resonance::attach(id,crate::arcs::household::attach(id,station));
        let station=crate::circles::violence::side::ashwood::attach(id,station);
        let station=crate::circles::fraud::side::two_doors::attach(id,station);
        let station=crate::circles::heresy::side::chairlight::attach(id,station);
        let station=crate::circles::wrath::side::gunwale::attach(id,station);
        let station=crate::circles::violence::side::truckle::attach(id,station);
        let station=crate::circles::treachery::side::icehands::attach(id,station);
        Self {
            id,
            fields,
            station: crate::circles::lust::side::roofseam::attach(id,crate::circles::heresy::side::last_shirt::attach(id,station)),
            remainder: 0.0,
        }
    }

    /// A replaced copy that holds the hand lets go. Side fittings keep their
    /// gesture in state shared beyond this copy of the room; without the
    /// release, the copy that replaces it would show an abandoned grip.
    fn discard(mut self) {
        self.station.cancel();
    }
}

pub(crate) struct World {
    pub(crate) active: Room,
    parked: Vec<Option<Room>>,
    /// The room whose fitting the operator's one hand holds. The host selects
    /// other rooms to read them while a grip lasts, so it can be parked.
    hand: Option<usize>,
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
            hand: None,
        }
    }

    /// The operator has one hand: taking hold in the room on stage first lets
    /// go of a grip a parked room still keeps, so the shared state of a side
    /// fitting only ever describes the holder's gesture.
    pub(crate) fn grab(&mut self, id: i32) {
        let here = self.active.id;
        if let Some(holder) = self.hand.filter(|&room| room != here)
            && let Some(room) = self.parked.get_mut(holder).and_then(Option::as_mut)
        {
            room.station.cancel();
        }
        self.active.station.grab(id);
        self.hand = Some(here);
    }

    /// Lets go in the room on stage, keeping the move or abandoning it.
    pub(crate) fn let_go(&mut self, keep: bool) {
        if keep {
            self.active.station.release();
        } else {
            self.active.station.cancel();
        }
        if self.hand == Some(self.active.id) {
            self.hand = None;
        }
    }

    pub(crate) fn replace(&mut self, room: Room) {
        let new_id = room.id;
        let old = std::mem::replace(&mut self.active, room);
        // The copy this one replaces: the room on stage, or a copy a
        // checkpoint finds already parked.
        let replaced = if new_id == old.id {
            Some(old)
        } else {
            let stale = self.parked.get_mut(new_id).and_then(Option::take);
            let old_id = old.id;
            if old_id >= self.parked.len() {
                self.parked.resize_with(old_id + 1, || None);
            }
            self.parked[old_id] = Some(old);
            stale
        };
        // Taking hold elsewhere already let go of any other grip, so only the
        // holder's release can touch the shared state of a fitting.
        if let Some(copy) = replaced {
            copy.discard();
        }
        if self.hand == Some(new_id) {
            self.hand = None;
        }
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
