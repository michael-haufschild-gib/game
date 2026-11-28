use ninth_bell::{
    cancel, drag_to, grab, inspect, load_begin, load_commit, load_value, meter, prop, release,
    reset, save, save_len, step,
};

fn place(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}

fn onto(id: i32, target: u32) {
    place(id, prop(target, 1), prop(target, 2));
}

fn travel(seconds: u32) {
    for _ in 0..seconds * 60 {
        step(1.0 / 60.0);
    }
}

fn assert_stays_solved(scene: u32, final_prop: u32) {
    let record: Vec<_> = (0..save_len()).map(|field| save(field)).collect();
    reset(scene);
    assert_eq!(meter(3), 0.0);
    assert_eq!(load_begin(scene), 1);
    for (index, value) in record.into_iter().enumerate() {
        assert_eq!(load_value(index as u32, value), 1);
    }
    assert_eq!(load_commit(), 1);
    assert_eq!(meter(3), 1.0);
    assert_eq!(
        prop(final_prop, 6),
        0.0,
        "a remembered deed was offered a second time"
    );
}

#[test]
fn a_rag_misses_the_lower_hand_until_its_return_current_is_deflected() {
    reset(7);
    inspect(1);
    let mut previous = prop(1, 2);
    for _ in 0..110 {
        step(1.0 / 60.0);
        let current = prop(1, 2);
        assert!(
            (current - previous).abs() < 8.0,
            "the rag jumped between the two wind streams"
        );
        previous = current;
    }
    travel(4);
    inspect(2);
    assert_eq!(meter(3), 0.0);
    assert!(
        prop(1, 2) < 320.0,
        "the missed scarf should be recoverable from the high net"
    );
    let caught = prop(1, 2);
    place(0, 498.0, 247.0);
    assert_eq!(
        prop(1, 2),
        caught,
        "adjusting the wind moved the cloth already caught by the net"
    );
    inspect(1);
    travel(4);
    assert!(
        prop(1, 2) > 350.0,
        "the same scarf never reached the waiting lower hand"
    );
    inspect(2);
    assert_stays_solved(7, 2);
}

#[test]
fn the_tipped_sail_cart_returns_and_a_reef_with_windward_ballast_stays_upright() {
    reset(8);
    inspect(2);
    travel(6);
    assert!(
        prop(2, 1) < 348.0 && prop(3, 6) == 0.0,
        "a tipped cart carried its line across"
    );
    place(0, 403.0, 322.0);
    inspect(2);
    travel(6);
    assert_eq!(
        prop(3, 6),
        0.0,
        "reefing alone should still heel the empty windward runner"
    );
    place(1, 335.0, 394.0);
    inspect(2);
    travel(6);
    assert!(prop(2, 1) > 620.0);
    inspect(3);
    assert_stays_solved(8, 3);
}

#[test]
fn a_closed_speech_branch_keeps_the_listener_silent_until_the_leaky_branch_is_capped() {
    reset(9);
    onto(0, 5);
    place(1, 632.0, 351.0);
    onto(2, 3);
    travel(1);
    assert_eq!(prop(3, 6), 0.0);
    grab(0);
    drag_to(prop(4, 1), prop(4, 2));
    cancel();
    assert_eq!(
        prop(0, 1),
        prop(5, 1),
        "cancel changed which tube was stopped"
    );
    onto(0, 4);
    travel(1);
    assert_eq!(prop(3, 6), 1.0);
    inspect(3);
    assert_stays_solved(9, 3);
}

#[test]
fn each_gauze_needs_its_own_steady_hem_before_the_stationary_shadow_reads() {
    reset(10);
    onto(0, 7);
    onto(1, 7);
    place(2, 568.0, 308.0);
    place(3, 391.0, 382.0);
    travel(2);
    assert_eq!(
        prop(4, 6),
        0.0,
        "weight on the head batten steadied the loose hems"
    );
    onto(0, 5);
    travel(1);
    onto(1, 6);
    travel(2);
    assert!(meter(7) > 65.0 && (meter(4) - 645.0).abs() < 8.0);
    inspect(4);
    assert_stays_solved(10, 4);
}

#[test]
fn a_berth_holds_the_lift_for_loading_and_a_half_sail_lands_it_at_the_scarf() {
    reset(11);
    onto(2, 5);
    assert_eq!(prop(2,4),0.,"the unsupported platform took the chest");
    let missed=[prop(2,1),prop(2,2)];
    travel(1);
    assert_eq!(prop(2,1),missed[0]);
    assert!(prop(2,2)>missed[1]+30.,"the unsupported chest did not fall below the moving boards");
    place(0, 373.0, 335.0);
    travel(3);
    inspect(1);
    onto(2, 5);
    assert!(
        prop(2, 1) > 570.0,
        "the cleated platform failed to take the chest"
    );
    inspect(1);
    travel(3);
    let loaded=[prop(2,1),prop(2,2)];
    place(2,314.,409.);
    assert_eq!([prop(2,1),prop(2,2)],loaded,"the skids left the chocks in mid-air");
    assert_eq!(
        prop(3, 6),
        0.0,
        "an overdriven lift stopped at the intermediate window"
    );
    place(0, 373.0, 298.0);
    travel(3);
    inspect(3);
    assert_stays_solved(11, 3);
}

#[test]
fn covering_the_exhaust_holds_both_tongues_up_and_patching_the_fold_restores_an_answer() {
    reset(12);
    onto(0, 5);
    place(1, 438.0, 377.0);
    place(2, 573.0, 388.0);
    travel(3);
    assert!(meter(4) > 0.6 && meter(5) > 0.6 && prop(3, 6) == 0.0);
    onto(0, 4);
    travel(4);
    assert_eq!(
        prop(3, 6),
        1.0,
        "no distinct call followed by a reply was recovered"
    );
    inspect(3);
    assert_stays_solved(12, 3);
}

#[test]
fn reversing_the_drums_moves_lucias_pen_strokes_to_the_far_side_of_the_bell() {
    reset(13);
    onto(0, 6);
    place(1, 552.0, 306.0);
    place(2, 656.0, 348.0);
    inspect(4);
    travel(2);
    assert!(meter(4) < meter(5) && prop(5, 6) == 0.0);
    onto(3, 9);
    inspect(4);
    travel(2);
    assert!(meter(4) > meter(5) && prop(5, 6) == 1.0);
    inspect(5);
    assert_stays_solved(13, 5);
}
