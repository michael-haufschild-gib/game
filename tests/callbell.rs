use ninth_bell::core::callbell::{callbell_angle, callbell_reset, callbell_step};

#[test]
fn a_gentle_tug_swings_the_yoke_while_a_full_stroke_strikes_the_sound_bow() {
    callbell_reset();
    let mut soft = 0.0_f32;
    for _ in 0..60 {
        soft = soft.max(callbell_step(1.0 / 120.0, 0.03));
    }
    assert!(callbell_angle(0) > 0.005);
    assert_eq!(soft, 0.0);
    callbell_reset();
    let mut strongest = 0.0_f32;
    for i in 0..60 {
        let t = (i as f32 / 54.0).min(1.0);
        strongest = strongest.max(callbell_step(1.0 / 120.0, t * t * (3.0 - 2.0 * t)));
        assert!((callbell_angle(1) - callbell_angle(0)).abs() <= 0.231);
    }
    assert!(strongest > 1.6);
    assert!(callbell_angle(0) > 0.3);
    for _ in 0..720 {
        callbell_step(1.0 / 120.0, 0.0);
    }
    assert!(callbell_angle(0).abs() < 0.001);
    assert!(callbell_angle(1).abs() < 0.01);
}
