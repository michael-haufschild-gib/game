//! Passenger weight and first moment about the keel. Keep a pair of contact
//! readings independent of the world to permit sampling the hull while a
//! character's fixed step owns its body.
use super::super::Actor;
use std::cell::Cell;

#[derive(Clone, Copy)]
pub(crate) enum Passenger {
    Mara,
    Silvio,
}
thread_local! {static WEIGHT:Cell<[Option<f32>;2]>=const{Cell::new([None;2])};}
pub(in crate::physics::traverse) fn contact(person: Passenger, body: &Actor) {
    super::bridge::contact(person, body);
    crate::circles::lust::side::windwalk::person(person as usize, body.riding.filter(|d|d.scene==10).map(|_|body.x));
    let mut bridal=BRIDAL_LOAD.get();
    bridal[person as usize]=body.riding.is_some_and(|d|d.scene==11);
    BRIDAL_LOAD.set(bridal);
    let mut weights = WEIGHT.get();
    weights[person as usize] = body
        .riding
        .filter(|d| d.scene == 28)
        .map(|d| ((body.x - d.x) / d.half).clamp(-1., 1.));
    WEIGHT.set(weights);
}
thread_local! {static BRIDAL_LOAD:Cell<[bool;2]>=const{Cell::new([false;2])};}
pub(crate) fn bridal_weight()->f32 {
    let [mara,silvio]=BRIDAL_LOAD.get();
    0.009*f32::from(mara)+0.012*f32::from(silvio)
}
pub(crate) fn displacement() -> (f32, f32) {
    let mut tonnes = 0.;
    let mut moment = 0.;
    for (contact, mass) in WEIGHT.get().into_iter().zip([0.058, 0.079]) {
        if let Some(arm) = contact {
            tonnes += mass;
            moment += mass * arm;
        }
    }
    // A narrow timber waterplane settles about 1.2 px under Mara. Moving
    // the pair to one end also rotates the gunwale about the immersed centre.
    (21. * tonnes, 0.48 * moment)
}

// V1 kept only the latest machine. A proven later chapter still entitles the
// traveller to the old crossing, even before revisiting the lock and painter.
thread_local! {static PREVIOUS_PASSAGE:Cell<bool>=const{Cell::new(false)};}
#[unsafe(no_mangle)]
pub extern "C" fn ferry_previous_passage(earned: u32) {
    PREVIOUS_PASSAGE.set(earned == 1);
}
pub(crate) fn service_earned() -> bool {
    PREVIOUS_PASSAGE.get()
}
