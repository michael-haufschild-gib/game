use ninth_bell::physics::traverse::{actor_get, actor_reset, guide_get, guide_reset, guide_step};

#[test]
fn silvio_has_to_jump_the_same_broken_stage_and_cannot_tow_mara_after_him() {
    actor_reset(253.0, 800.0);
    guide_reset(253.0, 800.0);
    let mut apex = 423.0_f32;
    let mut saw_flight = false;
    for _ in 0..240 {
        guide_step(1.0 / 60.0, 384.0, 423.0, 800.0);
        apex = apex.min(guide_get(1));
        saw_flight |= guide_get(4) == 3.0 || guide_get(4) == 4.0;
        assert_eq!(actor_get(0), 253.0);
    }
    assert!(
        saw_flight && apex < 391.0,
        "the guide crossed the missing boards without leaving the ground"
    );
    assert!((guide_get(0) - 384.0).abs() < 0.1 && (guide_get(1) - 423.0).abs() < 0.1);
}

#[test]
fn the_prompter_stops_at_a_closed_fire_door_before_reaching_his_rendezvous() {
    guide_reset(558.0, 602.0);
    for _ in 0..120 {
        guide_step(1.0 / 60.0, 675.0, 423.0, 602.0);
    }
    assert!((guide_get(0) - 602.0).abs() < 0.1);
    for _ in 0..120 {
        guide_step(1.0 / 60.0, 675.0, 423.0, 760.0);
    }
    assert!((guide_get(0) - 675.0).abs() < 0.1 && guide_get(2).abs() < 0.1);
}

#[test]
fn the_guide_and_mara_can_jump_from_the_catch_floor_to_each_wind_arch_lip() {
    use ninth_bell::physics::traverse::{actor_go, actor_restore, actor_tick};
    let room = 8.0 * 960.0;
    for (start, finish) in [(209.0, 245.0), (157.0, 126.0)] {
        actor_restore(room + start, 470.0, room + 800.0);
        guide_reset(room + start, room + 800.0);
        actor_go(room + finish, 400.0, 0);
        let mut climbed = [false; 2];
        for _ in 0..240 {
            actor_tick(1.0 / 60.0);
            guide_step(1.0 / 60.0, room + finish, 400.0, room + 800.0);
            climbed[0] |= actor_get(4) == 6.0;
            climbed[1] |= guide_get(4) == 6.0;
        }
        assert_eq!(
            climbed,
            [true, true],
            "one traveler could not catch the raised arch"
        );
        assert!((actor_get(0) - room - finish).abs() < 0.1);
        assert!((guide_get(0) - room - finish).abs() < 0.1);
    }
}
