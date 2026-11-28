use ninth_bell::circles::lust::squall::{squall_pose, squall_reset, squall_step};

fn separation() -> f32 {
    (squall_pose(1, 0) - squall_pose(0, 0)).hypot(squall_pose(1, 1) - squall_pose(0, 1))
}
fn play(rate: usize, draft: f32, tied: u32) {
    for _ in 0..rate * 5 {
        squall_step(1.0 / rate as f32, draft, tied);
    }
}

#[test]
fn vane_bears_on_the_wrists_and_the_caught_cuff_keeps_both_hands_together() {
    squall_reset(0);
    play(60, 0.0, 0);
    let open = squall_pose(1, 1);
    squall_reset(0);
    play(30, 1.0, 0);
    assert!(squall_pose(1, 1) < open - 13.0);
    assert!(separation() > 18.0);
    let before = squall_pose(1, 0);
    squall_step(1.0 / 60.0, 1.0, 1);
    assert!((squall_pose(1, 0) - before).abs() < 1.0);
    play(60, 1.0, 1);
    assert!(separation() < 0.01);
    let fabric = squall_pose(0, 3);
    play(30, 0.0, 1);
    assert!(separation() < 0.01 && (fabric - squall_pose(0, 3)).abs() > 1.0);
    squall_reset(1);
    assert!(separation() < 0.01);
}
