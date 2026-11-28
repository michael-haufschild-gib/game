use ninth_bell::circles::lust::side::roofseam::{
    roof_load_begin, roof_load_end, roof_load_value, roof_read as f, roof_reset, roof_sill,
    roof_step,
};
use ninth_bell::{cancel, count, drag_to, grab, inspect, meter, prop, release, reset, visit};

fn id(k: u16) -> u32 {
    let Some(i) = (0..count()).find(|&i| prop(i, 0) == f32::from(k)) else {
        panic!("The physical room is missing its fitting {k}");
    };
    i
}
fn fill(ticks: u16) {
    for _ in 0..ticks {
        roof_step(1. / 60., 1);
    }
}
fn move_to(k: u16, x: f32, y: f32) {
    grab(id(k) as i32);
    drag_to(x, y);
    release();
}
fn begin() {
    roof_reset();
    reset(13);
    fill(1);
}
fn arrange() {
    begin();
    move_to(3600, 834., 367.);
    fill(270);
}
fn give() {
    move_to(3602, f(20) + 960., f(21));
}
fn remember() -> [f32; 19] {
    std::array::from_fn(|i| f(i))
}
fn reopen(r: [f32; 19], front: u32) -> u32 {
    roof_load_begin();
    for (i, v) in r.into_iter().enumerate() {
        assert_eq!(roof_load_value(i, v), 1);
    }
    roof_load_end(front)
}

#[test]
fn the_shovel_needs_a_free_shoulder_and_water_travels_down_the_sewn_hem_into_the_next_room() {
    roof_reset();
    reset(13);
    roof_step(0.1, 0);
    assert_eq!(prop(id(3600), 5), 0.);
    fill(60);
    give();
    assert_eq!(f(0), 1.);
    assert!(f(19) > 0.97 && f(5) > 0.23);
    grab(id(3600) as i32);
    drag_to(834., 367.);
    fill(15);
    assert!(f(25) > 0.99 && f(6) < 0.001);
    cancel();
    assert_eq!(f(25), 0.);
    visit(14);
    move_to(3601, 112., 345.);
    fill(30);
    assert!(f(12) > f(18) && f(19) > 0.1);
    fill(240);
    assert!(f(19) < 0.1 && f(6) > 0.23 && f(5) < 0.03);
    assert_eq!(meter(3), 0.);
    visit(13);
    assert_eq!(prop(id(3600), 2), 367.);
    move_to(3602, 831., 332.);
    assert_eq!(f(0), 1.);
    give();
    assert_eq!(f(0), 2.);
}

fn follow_the_turn() {
    let mut tip = [f(28), f(29)];
    for _ in 0..170 {
        fill(1);
        let next = [f(28), f(29)];
        assert!(
            (next[0] - tip[0]).hypot(next[1] - tip[1]) < 5.2,
            "the fire jumped from one side of the worker to the other"
        );
        tip = next;
    }
    assert_eq!(f(0), 4.);
}
fn follow_the_grade() {
    let mut previous = f(7);
    let mut crossed = false;
    for _ in 0..310 {
        fill(1);
        let x = f(7);
        assert!((x - previous).abs() < 0.85 && (f(24) - roof_sill(x)).abs() < 0.01);
        if previous < 0. && x >= 0. {
            assert!(f(10) > 0.7 && f(22) > x);
            crossed = true;
        }
        previous = x;
    }
    assert!(crossed && f(0) == 7. && f(10) > 0.7);
}
#[test]
fn her_feet_and_live_coal_cross_the_same_grade_and_reopen_at_the_same_place() {
    arrange();
    give();
    let start = f(7);
    fill(35);
    assert!(f(7) < start - 8. && f(22) < f(7));
    follow_the_turn();
    let travelling = remember();
    let hand = [f(22), f(23)];
    assert_eq!(reopen(travelling, 14), 1);
    assert_eq!([f(22), f(23)], hand);
    follow_the_grade();
    assert_eq!([f(28), f(29)], [84., 383.]);
    assert!((roof_sill(-68.) - roof_sill(0.)).abs() > 10.);
    let warm = remember();
    visit(13);
    assert_eq!(prop(id(3602), 5), 0.);
    visit(14);
    assert_eq!(reopen(warm, 14), 1);
    assert_eq!(f(22), 74.);
    assert_eq!(meter(3), 0.);
}

#[test]
fn the_leak_quenches_the_pan_in_passage_and_tilde_can_take_it_back_for_another_coal() {
    arrange();
    give();
    move_to(3600, 834., 295.);
    fill(490);
    assert_eq!([f(0), f(10), f(11)], [5., 0., 1.]);
    let cold = remember();
    let room = if f(20) < 0. { 13 } else { 14 };
    visit(room);
    assert_eq!(prop(id(3603), 5), 1.);
    inspect(id(3603) as i32);
    assert_eq!(f(0), 2.);
    visit(14);
    move_to(3601, 112., 345.);
    fill(720);
    assert_eq!([f(0), f(11)], [7., 1.]);
    assert!(f(10) > 0.5 && f(6) > 0.2);
    let success = remember();
    assert_eq!(reopen(cold, 13), 0);
    let mut forged = cold;
    forged[10] = 0.8;
    assert_eq!(reopen(forged, 14), 0);
    assert_eq!(remember(), success);
    assert_eq!(reopen(cold, 14), 1);
    assert_eq!(f(10), 0.);
}
