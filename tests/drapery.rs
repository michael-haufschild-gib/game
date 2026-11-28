use ninth_bell::physics::drapery::{
    drapery_bend, drapery_contact, drapery_coordinate, drapery_meta, drapery_reset, drapery_span,
    drapery_step,
};
use ninth_bell::physics::traverse::{
    actor_get, actor_go, actor_reset, actor_tick, guide_get, guide_reset, guide_step,
};

const FRAME: f32 = 1.0 / 60.0;
fn point(scene: u32, i: u32) -> [f32; 2] {
    [
        drapery_coordinate(scene, i, 0),
        drapery_coordinate(scene, i, 1),
    ]
}
fn shape(scene: u32) -> Vec<[f32; 2]> {
    let count = (drapery_meta(scene, 1) * drapery_meta(scene, 2)) as u32;
    (0..count).map(|i| point(scene, i)).collect()
}
fn distance(a: [f32; 2], b: [f32; 2]) -> f32 {
    (a[0] - b[0]).hypot(a[1] - b[1])
}
fn drift(a: &[[f32; 2]], b: &[[f32; 2]]) -> f32 {
    a.iter()
        .zip(b)
        .map(|(a, b)| distance(*a, *b))
        .fold(0.0, f32::max)
}
fn frames(scene: u32, n: u32, flags: u32) {
    for _ in 0..n {
        drapery_step(scene, FRAME, flags);
    }
}

#[test]
fn a_real_walker_brushes_the_sleeve_while_the_single_tack_stays_fixed() {
    drapery_reset();
    actor_reset(244.0, 801.0);
    actor_go(329.0, 423.0, 0);
    let tack = point(0, 1);
    let rest = shape(0);
    let mut displaced = 0.0_f32;
    let mut crossed = false;
    for _ in 0..180 {
        actor_tick(FRAME);
        drapery_step(0, FRAME, 1);
        if (actor_get(0) - tack[0]).abs() < 8.0 {
            crossed = true;
            displaced = displaced.max(drift(&rest, &shape(0)));
        }
    }
    assert!(
        crossed && displaced > 9.0,
        "Mara passed through the sleeve ({displaced}px deflection)"
    );
    assert_eq!(point(0, 1), tack);
    assert!(
        (actor_get(0) - 329.0).abs() < 1.0,
        "cloth stopped ordinary traversal"
    );
}

#[test]
fn the_guides_own_body_displaces_cloth_even_with_mara_in_a_different_scene() {
    drapery_reset();
    let room = 2;
    let origin = room as f32 * 960.0;
    let x = drapery_meta(room, 3);
    actor_reset(253.0, 3500.0);
    guide_reset(origin + x - 30.0, 3500.0);
    let hem = point(room, 9);
    let mut clearance = 0.0_f32;
    for _ in 0..90 {
        guide_step(FRAME, origin + x + 32.0, 423.0, 3500.0);
        drapery_step(room, FRAME, 2);
        if (guide_get(0) - origin - x).abs() < 12.0 {
            clearance = clearance.max(distance(point(room, 9), hem));
        }
    }
    assert!(
        clearance > 8.0,
        "Silvio crossed through the hemp ({clearance}px deflection)"
    );
    assert_eq!(actor_get(0), 253.0);
}

#[test]
fn kneeling_under_the_sleeve_removes_the_collision_at_maras_previous_shoulder_height() {
    drapery_reset();
    let scene = 8;
    let x = scene as f32 * 960.0 + drapery_meta(scene, 3);
    actor_reset(x, x + 400.0);
    drapery_step(scene, FRAME, 4);
    let empty = shape(scene);
    drapery_step(scene, FRAME, 5);
    assert!(drift(&empty, &shape(scene)) > 8.0);
    drapery_bend(scene, 12.0, -7.0, 16.0, 3.0);
    drapery_step(scene, FRAME, 5);
    assert_eq!(empty, shape(scene));
    drapery_step(scene, FRAME, 5);
    assert!(
        drift(&empty, &shape(scene)) > 8.0,
        "standing again left the old bent contact behind"
    );
}

#[test]
fn a_moving_load_bends_hemp_which_swings_free_then_settles_again() {
    drapery_reset();
    let scene = 2;
    let knot = point(scene, 0);
    let resting = shape(scene);
    let heel = resting[9];
    for frame in 0..36 {
        let x = heel[0] - 24.0 + frame as f32;
        drapery_contact(scene, x, heel[1] - 8.0, 14.0, 1.0, 0.0);
        drapery_step(scene, FRAME, 0);
    }
    let bent = shape(scene);
    assert!(
        distance(bent[9], heel) > 12.0 && distance(bent[2], resting[2]) < distance(bent[9], heel)
    );
    frames(scene, 2, 0);
    assert!(
        distance(point(scene, 9), heel) > 9.0,
        "rope snapped back on release"
    );
    frames(scene, 550, 0);
    let settled = shape(scene);
    drapery_reset();
    frames(scene, 588, 0);
    assert!(
        drift(&settled, &shape(scene)) < 2.5,
        "the weight permanently stretched a free rope"
    );
    assert_eq!(point(scene, 0), knot);
}

#[test]
fn turning_an_anchored_beam_lifts_the_hemp_from_its_free_end() {
    drapery_reset();
    let scene = 2;
    let hem = point(scene, 9);
    let tack = point(scene, 0);
    let hub = hem[0] - 42.0;
    drapery_contact(scene, hub, hem[1], 7.0, 0.0, 0.0);
    drapery_span(scene, 0.0, 49.0, 0.0, 0.0);
    drapery_step(scene, FRAME, 4);
    assert!(distance(point(scene, 9), hem) < 0.01);
    drapery_contact(scene, hub, hem[1], 7.0, 0.0, 0.0);
    drapery_span(scene, 49.0, 0.0, 49.0, -49.0);
    drapery_step(scene, FRAME, 4);
    assert!(
        point(scene, 9)[1] < hem[1] - 6.9,
        "the rotating end passed through the hem"
    );
    assert_eq!(point(scene, 0), tack);
}

#[test]
fn quiet_cloth_keeps_real_contact_and_pause_freezes_even_with_a_queued_load() {
    drapery_reset();
    let scene = 7;
    frames(scene, 8, 4);
    let rest = shape(scene);
    let hem = rest[22];
    for _ in 0..25 {
        drapery_contact(scene, hem[0] - 4.0, hem[1], 18.0, 0.0, 0.0);
        drapery_step(scene, FRAME, 4);
    }
    let pushed = shape(scene);
    assert!(drift(&rest, &pushed) > 12.0);
    drapery_contact(scene, hem[0] + 4.0, hem[1], 32.0, 8.0, 0.0);
    drapery_step(scene, 0.0, 4);
    assert_eq!(
        pushed,
        shape(scene),
        "opening programme advanced the fabric"
    );
    frames(scene, 1, 4);
    assert_eq!(rest, shape(scene), "a queued contact survived the pause");
    frames(scene, 90, 4);
    assert_eq!(rest, shape(scene), "the reduced-motion hem is fluttering");
    assert_eq!(rest[0], pushed[0]);
    assert_eq!(rest[3], pushed[3]);
}

#[test]
fn scrolling_to_another_cut_preserves_the_original_tacks_and_fixed_step_state() {
    drapery_reset();
    let scene = 7;
    let rest = shape(scene);
    frames(scene, 80, 0);
    let windy = shape(scene);
    assert!(
        drift(&rest, &windy) > 10.0,
        "Lust's gauze moved only {} pixels in the draught",
        drift(&rest, &windy)
    );
    frames(8, 45, 0);
    assert_eq!(windy, shape(scene));
    drapery_reset();
    assert_eq!(rest, shape(scene), "the cut moved on reload");
    for _ in 0..40 {
        drapery_step(scene, 1.0 / 30.0, 0);
    }
    assert!(
        drift(&windy, &shape(scene)) < 0.02,
        "display refresh changed the simulated wind"
    );
    drapery_reset();
    drapery_step(scene, 90.0, 0);
    let bounded = shape(scene);
    drapery_reset();
    drapery_step(scene, 0.05, 0);
    assert_eq!(
        bounded,
        shape(scene),
        "a suspended browser replayed its full absence"
    );
}
