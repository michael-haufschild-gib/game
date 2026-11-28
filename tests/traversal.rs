use ninth_bell::physics::traverse::{
    actor_get, actor_go, actor_limit, actor_reset, actor_restore, actor_stop, actor_tick, terrain,
    terrain_count,
};

fn advance(frames: usize) {
    for _ in 0..frames {
        actor_tick(1.0 / 60.0);
    }
}

fn journey(x: f32, y: f32, pace: u32, frames: usize) -> [bool; 8] {
    actor_go(x, y, pace);
    let mut saw = [false; 8];
    for _ in 0..frames {
        actor_tick(1.0 / 60.0);
        saw[actor_get(4) as usize] = true;
    }
    saw
}

#[test]
fn walking_to_ballast_leaps_the_broken_board_and_lands_on_rendered_work_deck() {
    actor_reset(253.0, 800.0);
    actor_go(365.0, 409.0, 0);
    let mut peak = 423.0_f32;
    let mut falling = false;
    for _ in 0..120 {
        actor_tick(1.0 / 60.0);
        peak = peak.min(actor_get(1));
        falling |= actor_get(4) == 4.0 && actor_get(3) > 0.0;
    }
    assert!(peak < 390.0 && falling);
    assert!((actor_get(0) - 365.0).abs() < 0.1);
    assert_eq!(actor_get(1), 423.0);
    let supported = (0..terrain_count(0)).any(|i| {
        terrain(0, i, 1) < 365.0 && terrain(0, i, 2) > 365.0 && terrain(0, i, 3) == actor_get(1)
    });
    assert!(supported);
}

#[test]
fn a_requested_drop_can_recover_from_the_catch_floor_by_grabbing_the_bank() {
    actor_reset(330.0, 800.0);
    let down = journey(289.0, 464.0, 0, 120);
    assert!(down[4]);
    assert_eq!(actor_get(1), 465.0);
    let out = journey(347.0, 423.0, 0, 160);
    assert!(out[5] && out[6]);
    assert_eq!(actor_get(0), 347.0);
    assert_eq!(actor_get(1), 423.0);
}

#[test]
fn holding_runs_up_to_the_iron_gate_and_an_opened_gate_allows_real_climbing() {
    actor_reset(350.0, 720.0);
    let blocked = journey(1090.0, 423.0, 1, 220);
    assert!(blocked[2]);
    assert_eq!(actor_get(0), 720.0);
    actor_limit(1760.0);
    let ledge = journey(780.0, 373.0, 1, 150);
    assert!(ledge[5] && ledge[6]);
    assert_eq!(actor_get(1), 373.0);
    let returned = journey(692.0, 423.0, 2, 190);
    assert!(returned[4]);
    assert!(!returned[2]);
    assert_eq!(actor_get(1), 423.0);
    assert_eq!(actor_get(5), -1.0);
}

#[test]
fn entering_the_culvert_strokes_below_its_waterline_and_climbs_onto_the_dock() {
    actor_reset(229.0, 800.0);
    let immersed = journey(151.0, 479.0, 0, 210);
    assert!(immersed[7]);
    assert!(actor_get(1) > 465.0 && actor_get(1) < 491.0);
    assert_eq!(actor_get(9), 421.0);
    actor_stop();
    advance(20);
    let out = journey(234.0, 423.0, 0, 210);
    assert!(out[5] && out[6]);
    assert_eq!(actor_get(0), 234.0);
    assert_eq!(actor_get(1), 423.0);
    assert_eq!(actor_get(9), 0.0);
}

#[test]
fn returning_to_an_underwater_save_respects_the_floor_and_retains_free_backtracking() {
    actor_restore(155.0, 780.0, 800.0);
    assert_eq!(actor_get(1), 491.0);
    actor_go(47.0, 423.0, 0);
    advance(255);
    assert_eq!(actor_get(0), 47.0);
    assert!(actor_get(1) < 423.0 && actor_get(1) > 414.0);
    actor_go(f32::NAN, 400.0, 0);
    assert_eq!(actor_get(6), 47.0);
}

#[test]
fn buoyancy_still_raises_a_diver_pressed_against_a_deep_vertical_bank() {
    actor_restore(111.2, 490.0, 800.0);
    let exit = journey(93.0, 416.0, 0, 200);
    assert!(exit[7] && exit[6]);
    assert_eq!(actor_get(0), 93.0);
}

#[test]
fn stopping_mid_climb_holds_that_rung_and_reversing_drops_back_down() {
    actor_reset(730.0, 800.0);
    actor_go(780.0, 373.0, 0);
    for _ in 0..120 {
        actor_tick(1.0 / 60.0);
        if actor_get(4) == 6.0 {
            break;
        }
    }
    assert_eq!(actor_get(4), 6.0);
    actor_stop();
    let y = actor_get(1);
    advance(45);
    assert_eq!(actor_get(1), y);
    assert_eq!(actor_get(4), 5.0);
    let back = journey(695.0, 423.0, 0, 160);
    assert!(back[4]);
    assert_eq!(actor_get(1), 423.0);
}
