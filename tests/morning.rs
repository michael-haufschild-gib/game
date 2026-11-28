use ninth_bell::circles::square::side::morning::{morning_get, morning_restore, morning_step, morning_yard, morning_yard_restore};
use ninth_bell::physics::traverse::{actor_get, actor_go, actor_reset, actor_tick};
use std::f32::consts::PI;

const JOIN: f32 = 63. * 960.;
const END: f32 = 64. * 960. - 42.;
const FRAME: f32 = 1. / 60.;

fn fresh() {
    actor_reset(JOIN - 208., END);
    assert_eq!(morning_restore(0, 0., 0.), 1);
    assert_eq!(morning_yard_restore(0, 0., 0., 0.), 1);
}

fn walk(offset: f32, printed: u32) {
    actor_go(JOIN + offset, 423., 1);
    for _ in 0..240 {
        actor_tick(FRAME);
        morning_step(FRAME, printed);
        if (actor_get(0) - JOIN - offset).abs() < 0.02 { return; }
    }
    panic!("Mara failed to reach the working tread at {offset}");
}

fn wait(frames:u32) {
    for _ in 0..frames {morning_step(FRAME,1);}
}

#[test]
fn the_print_releases_only_the_stop_under_her_boot_and_the_rack_holds_on_her_return() {
    fresh();
    walk(-118., 0);
    assert_eq!([morning_get(0),morning_get(1)],[0.,0.]);
    wait(140);
    assert_eq!(morning_get(0),1.);
    assert!((morning_get(1)-PI/3.).abs()<0.0001);
    walk(-180.,1);
    wait(100);
    assert_eq!(morning_get(2),0.);
    assert_eq!(morning_get(0),1.);
    walk(125.,1);
    wait(120);
    assert_eq!(morning_get(0),3.);
    assert!((morning_get(1)-PI).abs()<0.0001);
    walk(-165.,1);
    assert_eq!(morning_get(0),3.);
}

#[test]
fn a_suspended_change_resumes_at_the_same_angle_and_angular_speed() {
    fresh();
    walk(-118.,1);
    let angle=morning_get(1);
    let speed=morning_get(2);
    assert!(angle>0.02 && angle<PI/3. && speed>0.15);
    wait(14);
    let advanced=[morning_get(1),morning_get(2)];
    assert_eq!(morning_restore(0,0.,0.),1);
    assert_eq!(morning_restore(1,angle,speed),1);
    assert_eq!(morning_restore(1,PI,0.),0);
    wait(14);
    assert_eq!([morning_get(1),morning_get(2)],advanced);
}

#[test]
fn the_spout_fills_both_mugs_but_only_the_one_in_her_hand_keeps_its_water() {
    fresh();
    walk(125.,1);
    let mut second=None;
    for _ in 0..1500 {
        wait(1);
        if morning_yard(0)==5. && morning_yard(3)>0.24 {
            second=Some([morning_yard(1),morning_yard(2),morning_yard(3)]);
            break;
        }
    }
    let Some([age,first,other])=second else {panic!("She never brought the second mug to the water")};
    assert_eq!(first,0.89);
    assert_eq!(morning_yard(9),309.);
    assert!(morning_yard(12)<700.);
    wait(600);
    let final_state=[morning_yard(0),morning_yard(2),morning_yard(3),morning_yard(12)];
    assert_eq!(final_state,[11.,0.89,0.,704.]);
    assert_eq!(morning_yard_restore(5,age,first,other),1);
    assert_eq!(morning_yard_restore(11,0.,0.,other),0);
    wait(600);
    assert_eq!([morning_yard(0),morning_yard(2),morning_yard(3),morning_yard(12)],final_state);
    assert!(morning_yard(6)>morning_yard(9));
}
