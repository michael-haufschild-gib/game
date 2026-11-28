use super::{Company, Court, JOINTS, stones::shore};
use crate::physics::surface::river::{river_follow, river_reset};

fn take(seam: f32, leave: f32, frames: u32, dt: f32) -> Court {
    river_reset();
    river_follow(14.0 * 960.0 + 480.0);
    let mut c = Court::new(seam, leave);
    for _ in 0..frames { c.step(dt, seam, leave); }
    c
}

#[test]
fn his_neighbour_receives_the_hail_until_he_physically_puts_his_hand_above_her() {
    let before = take(1., 0., 600, 0.1);
    let sheltered = take(1., 1., 600, 0.1);
    assert!(before.impacts[2] > 8, "the uncovered bonnet must receive the cold rain");
    assert!(sheltered.impacts[0] > before.impacts[0] * 2);
    assert!(sheltered.impacts[2] < before.impacts[2] / 4,
        "stones intercepted by his palm cannot also strike the ear");
    assert_eq!(sheltered.impacts[3], before.impacts[3], "neither body can shelter the far water");
    assert!(sheltered.impacts[3] > 100);
}

#[test]
fn a_lifted_head_requires_the_open_linen_while_both_knees_stay_on_the_same_bank() {
    let down = Company::pose(0., 0., 0., [0.; 2]);
    let high = Company::pose(1., 0., 0., [0.; 2]);
    let held = Company::pose(1., 1., 0., [0.; 2]);
    assert!(high.joints[2][1] + 7. < down.joints[2][1]);
    assert_eq!(&high.joints[10..12], &held.joints[10..12]);
    assert!((high.joints[10][1] - shore(high.joints[10][0])).abs() < 8.);
    assert!(held.joints[9][1] > down.joints[9][1] + 10., "her wrist can let go of the bonnet");
    let x = held.joints[7][0];
    assert_eq!(down.contact(x, 60., 119.).map(|hit| hit.0), Some(2));
    assert_eq!(held.contact(x, 60., 119.).map(|hit| hit.0), Some(0));
}

#[test]
fn render_cadence_does_not_change_the_two_witnesses_or_the_falling_stones() {
    let frequent = take(0.8, 0.7, 240, 1. / 60.);
    let slow = take(0.8, 0.7, 80, 1. / 20.);
    assert_eq!(frequent.paper, slow.paper);
    assert_eq!(frequent.impacts, slow.impacts);
    for i in 0..JOINTS { assert_eq!(frequent.people.joints[i], slow.people.joints[i]); }
}
