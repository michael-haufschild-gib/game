//! The operator has one hand. A save written mid-gesture reloads as if the
//! hand had let go, and a grip a parked room was left holding ends when
//! another room takes hold, so replacing either copy of a room cannot leave
//! or disturb a grip.
use ninth_bell::{
    cancel, count, drag_to, grab, load_begin, load_commit, load_value, prop, reset, save, save_len,
    scene_count, step, visit,
};

fn capture() -> Vec<f32> {
    (0..save_len()).map(|i| save(i)).collect()
}

fn load_into(scene: u32, fields: &[f32]) -> u32 {
    assert_eq!(load_begin(scene), 1);
    for (index, value) in fields.iter().enumerate() {
        if load_value(index as u32, *value) == 0 {
            return 0;
        }
    }
    load_commit()
}

fn settle(frames: usize) {
    for _ in 0..frames {
        step(1. / 60.);
    }
}

fn appearance() -> Vec<[f32; 8]> {
    (0..count())
        .map(|id| std::array::from_fn(|field| prop(id, field as u32)))
        .collect()
}

/// Every run starts in its own theatre, with no shared fitting state.
fn in_fresh_theatre<T: Send + 'static>(work: impl FnOnce() -> T + Send + 'static) -> T {
    std::thread::spawn(work)
        .join()
        .unwrap_or_else(|panic| std::panic::resume_unwind(panic))
}

/// Take hold of `handle` in the room on stage and pull it onto `target`'s
/// place, the hand still on it. False when the fitting cannot be taken.
fn hold(handle: u32, target: u32) -> bool {
    if prop(handle, 5) == 0. || prop(handle, 6) == 0. {
        return false;
    }
    let (x, y) = (prop(target, 1), prop(target, 2));
    grab(handle as i32);
    if prop(handle, 4) != 1. {
        return false;
    }
    drag_to(x, y);
    settle(17);
    true
}

/// Hold `handle` on `target`, save with the hand still on it, optionally let
/// go, optionally walk to the next room, and reload the saved room over the
/// copy on stage or the parked one. Returns what it shows.
fn reload_mid_gesture(
    scene: u32,
    handle: u32,
    target: u32,
    let_go: bool,
    walk_away: bool,
) -> Option<Vec<[f32; 8]>> {
    reset(scene);
    if !hold(handle, target) {
        return None;
    }
    let record = capture();
    if let_go {
        cancel();
    }
    if walk_away {
        assert_eq!(visit((scene + 1) % scene_count()), 1);
    }
    assert_eq!(load_into(scene, &record), 1);
    Some(appearance())
}

fn assert_reload_lets_go(scene: u32, handle: u32, target: u32, walk_away: bool) {
    let held =
        in_fresh_theatre(move || reload_mid_gesture(scene, handle, target, false, walk_away));
    let released =
        in_fresh_theatre(move || reload_mid_gesture(scene, handle, target, true, walk_away));
    assert_eq!(
        held, released,
        "room {scene} kept the grip on {handle} after reloading (walked away: {walk_away})"
    );
}

#[test]
fn reloading_a_room_over_a_held_fitting_shows_it_as_if_the_hand_had_let_go() {
    for scene in 0..scene_count() {
        let n = in_fresh_theatre(move || {
            reset(scene);
            count()
        });
        let gestures = (0..n).flat_map(|h| [0, n / 2, n - 1].map(|t| (h, t)));
        for ((handle, target), walk_away) in gestures.flat_map(|g| [(g, false), (g, true)]) {
            assert_reload_lets_go(scene, handle, target, walk_away);
        }
    }
}

/// One hand: a grip left in a parked room ends when the next room takes
/// hold, so resetting the parked room cannot disturb the grip on stage.
#[test]
fn resetting_a_parked_room_leaves_the_grip_in_the_room_on_stage() {
    for a in 0..scene_count() {
        let b = (a + 1) % scene_count();
        let (na, nb) = in_fresh_theatre(move || {
            reset(a);
            let na = count();
            assert_eq!(visit(b), 1);
            (na, count())
        });
        for (ha, hb) in (0..na).flat_map(|h| (0..nb).map(move |k| (h, k))) {
            let grips = [(a, ha, na / 2), (b, hb, nb / 2)];
            assert_eq!(
                in_fresh_theatre(move || hold_in_both(grips, true)),
                in_fresh_theatre(move || hold_in_both(grips, false)),
                "resetting room {a} disturbed the grip on {hb} in room {b}"
            );
        }
    }
}

/// Hold a fitting in room A, then one in room B; step back through A to B and
/// optionally reset the parked A. Returns what B shows.
fn hold_in_both(grips: [(u32, u32, u32); 2], reset_parked: bool) -> Option<Vec<[f32; 8]>> {
    let [(a, ha, ta), (b, hb, tb)] = grips;
    reset(a);
    let took = hold(ha, ta);
    assert_eq!(visit(b), 1);
    if !(took && hold(hb, tb)) {
        return None;
    }
    assert_eq!(visit(a), 1);
    assert_eq!(visit(b), 1);
    if reset_parked {
        reset(a);
        assert_eq!(visit(b), 1);
    }
    Some(appearance())
}
