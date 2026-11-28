//! Exercise the shipped checkpoint ABI with live operator input in every
//! room. A damaged room must never replace the one already on the stage.
use ninth_bell::{
    count, drag_to, grab, inspect, load_begin, load_begin_width, load_commit, load_value,
    meter, prop, release, reset, save, save_len, scene_count, step, visit,
};

fn capture() -> Vec<f32> {
    (0..save_len()).map(|i| save(i)).collect()
}

fn fill(fields: &[f32]) -> u32 {
    for (index, value) in fields.iter().enumerate() {
        if load_value(index as u32, *value) == 0 {
            return 0;
        }
    }
    load_commit()
}

fn load_into(scene: u32, fields: &[f32]) -> u32 {
    assert_eq!(load_begin(scene), 1);
    fill(fields)
}

/// A record written by an earlier edition declares its own, shorter width.
fn load_earlier_edition(scene: u32, fields: &[f32]) -> u32 {
    assert_eq!(load_begin_width(scene, fields.len() as u32), 1);
    fill(fields)
}

fn assert_restored_after_load(scene: u32, handle: u32) {
    let record = capture();
    let n = count();
    let old_done = meter(3);
    assert_eq!(visit((scene + 1) % scene_count()), 1);
    assert_eq!(
        load_into(scene, &record),
        1,
        "unreadable live record in {scene} after handle {handle}: {record:?}"
    );
    assert_eq!(count(), n);
    assert_eq!(meter(3), old_done);
    assert_eq!(capture(), record, "changed committed settings in {scene}");
    for id in 0..n {
        assert_ne!(
            prop(id, 4),
            1.,
            "left a hand gripping after loading {scene}"
        );
        assert!(prop(id, 1).is_finite() && prop(id, 2).is_finite());
    }
}

fn settle(frames: usize) {
    for _ in 0..frames {
        step(1. / 60.);
    }
}

fn operate(scene: u32, handle: u32, target: u32) {
    if prop(handle, 5) == 0. || prop(handle, 6) == 0. {
        return;
    }
    let x = prop(target, 1);
    let y = prop(target, 2);
    grab(handle as i32);
    if prop(handle, 4) == 1. {
        drag_to(x, y);
        // Save with a live pull, then perform the same contact and release it.
        settle(17);
        assert_restored_after_load(scene, handle);
        grab(handle as i32);
        drag_to(x, y);
        release();
    } else {
        inspect(handle as i32);
    }
    settle(43);
    assert_restored_after_load(scene, handle);
}

#[test]
fn every_room_restores_during_and_after_gestures_moving_between_its_own_fittings() {
    for scene in 0..scene_count() {
        reset(scene);
        assert_restored_after_load(scene, 0);
        let n = count();
        for target in 0..n {
            for handle in 0..n {
                operate(scene, handle, target);
            }
        }
    }
}

#[test]
fn damaged_or_truncated_records_leave_the_active_optical_setting_intact_for_every_room() {
    for scene in 0..scene_count() {
        reset(scene);
        let original = capture();
        reset(1);
        grab(0);
        drag_to(412., 302.);
        release();
        let lamp = prop(0, 1);
        for i in 0..original.len() {
            let mut bad = original.clone();
            bad[i] = f32::INFINITY;
            assert_eq!(load_into(scene, &bad), 0);
            assert_eq!(prop(0, 1), lamp);
        }
        assert_eq!(load_into(scene, &original[..original.len() - 1]), 0);
        assert_eq!(load_begin(scene), 1);
        assert_eq!(load_value(0, original[0]), 1);
        assert_eq!(load_value(0, original[0]), 0);
        assert_eq!(load_commit(), 0);
        assert_eq!(prop(0, 1), lamp);
        assert_eq!(load_into(scene, &original), 1);
    }
}

#[test]
fn a_draught_vane_held_at_the_instant_the_kerchief_lands_cannot_undo_its_saved_return_path() {
    reset(7);
    grab(0);
    drag_to(498., 247.);
    release();
    inspect(1);
    settle(117);
    assert_eq!(meter(8), 2.);
    grab(0);
    settle(100);
    assert_eq!(meter(8), 4.);
    drag_to(585., 359.);
    release();
    assert_eq!(prop(0, 1), 498.);
    assert_restored_after_load(7, 0);
    inspect(2);
    assert_eq!(meter(3), 1.);
    // The six-field flight record of the first edition, after the landing.
    assert_eq!(load_earlier_edition(7, &[585., 359., 4., 0., 247., 0.]), 1);
    assert_eq!(prop(2, 6), 1.);
    inspect(2);
    assert_eq!(meter(3), 1.);
}
