use ninth_bell::{
    count, drag_to, grab, inspect, meter, prop, release, reset, resonance_event, resonance_rake,
    resonance_restore, resonance_score, resonance_sequence, resonance_stroke, step,
};

fn part(kind: u32) -> u32 {
    (0..count())
        .find(|&id| prop(id, 0) == kind as f32)
        .unwrap_or(count())
}
fn trial(key: u32) {
    inspect(part(key) as i32);
    for _ in 0..90 {
        step(1. / 60.);
    }
}
fn carry(kind: u32, x: f32, y: f32) {
    grab(part(kind) as i32);
    drag_to(x, y);
    release();
}
fn dock(kind: u32, receiver: u32) {
    let id = part(receiver);
    carry(kind, prop(id, 1), prop(id, 2));
}

#[test]
fn one_knock_travels_the_two_real_lengths_and_a_felt_return_removes_the_delayed_second_horn_sound()
{
    assert_eq!(resonance_restore(0, 0.64, 7), 1);
    reset(7);
    let before = resonance_sequence();
    trial(1000);
    let direct = resonance_stroke(7, 1, 0, 0);
    let back = resonance_stroke(7, 1, 1, 0);
    assert!((direct - 46. / 343.).abs() < 0.001);
    assert!((back - direct - 124. / 343.).abs() < 0.001);
    assert!(resonance_stroke(7, 1, 1, 1) < resonance_stroke(7, 1, 0, 1));
    assert!((resonance_event(before + 1, 4) - (7. * 960. + 588.)).abs() < 1.);
    assert_eq!(resonance_event(before + 1, 1), 133.);
    for (arrival, port) in [(1, 0), (2, 1), (3, 0), (4, 1)] {
        let seq = before + arrival;
        let receiver = part(1001 + port);
        assert_eq!(resonance_event(seq, 6), port as f32);
        assert_eq!(resonance_event(seq, 7), prop(receiver, 2));
        assert_eq!(resonance_event(seq, 4), 7. * 960. + prop(receiver, 1));
        assert_eq!(resonance_event(seq, 5), f32::from(arrival > 2));
    }
    dock(1003, 1005);
    trial(1000);
    assert_eq!(resonance_rake(7, 1, 0), 1.);
    assert_eq!(resonance_rake(7, 0, 0), 1.);
    assert_eq!(resonance_score(0) as u32 & 3, 3);
    assert_eq!(meter(3), 0.);
}

#[test]
fn the_broken_spur_cannot_identify_either_singer_and_a_physical_elbow_restores_opposite_arrival_orders()
 {
    reset(10);
    assert_eq!(resonance_restore(0, 0.64, 10), 1);
    trial(1010);
    assert_eq!(resonance_rake(10, 0, 0), 0.);
    dock(1006, 1007);
    trial(1009);
    assert_eq!(resonance_rake(10, 0, 0), 0.);
    dock(1006, 1008);
    dock(1003, 1005);
    trial(1010);
    assert!(resonance_rake(10, 0, 3) < resonance_rake(10, 1, 3));
    trial(1009);
    assert!(resonance_rake(10, 1, 3) < resonance_rake(10, 0, 3));
    assert_eq!(resonance_score(0) as u32 & 12, 12);
}

#[test]
fn tuning_by_length_selects_each_voice_continuously_and_a_forged_performance_cannot_enter_the_square()
 {
    reset(12);
    assert_eq!(resonance_restore(0, 0.64, 12), 1);
    trial(1010);
    let detuned = resonance_rake(12, 0, 2);
    carry(1011, 187., 350.);
    trial(1010);
    let tenor = resonance_rake(12, 0, 2);
    assert!(tenor > detuned * 6.);
    trial(1009);
    let high_at_long = resonance_rake(12, 1, 2);
    carry(1011, 110., 350.);
    trial(1009);
    assert!(resonance_rake(12, 1, 2) > high_at_long * 6.);
    assert_eq!(resonance_score(0) as u32 & 48, 48);
    assert_eq!(resonance_restore(1 << 19, 0.64, 63), 0);
    assert_eq!(resonance_score(0) as u32 & 48, 48);
}
