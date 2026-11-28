use ninth_bell::physics::basins::{
    basin_cells, basin_height, basin_pulse, basin_reset, basin_step,
};

fn profile(key: u32) -> Vec<f32> {
    (0..basin_cells()).map(|i| basin_height(key, i)).collect()
}
fn peak(profile: &[f32]) -> f32 {
    profile.iter().fold(0_f32, |a, b| a.max(b.abs()))
}
fn drift(key: u32, width: f32, depth: f32, steps: u32) {
    for _ in 0..steps {
        basin_step(key, width, depth, 1. / 60.);
    }
}
#[test]
fn an_impact_travels_across_its_vessel_damps_and_adds_no_water_to_either_vessel() {
    basin_reset();
    drift(0, 115., 28., 120);
    assert_eq!(peak(&profile(0)), 0.);
    basin_pulse(0, 0.14, 3.4);
    let first = profile(0);
    let first_far = first[14];
    assert!(first[2] > first_far + 2.);
    drift(0, 115., 28., 61);
    let travelled = profile(0);
    assert!((travelled[14] - first_far).abs() > 0.10);
    assert!(travelled.iter().sum::<f32>().abs() < 0.0002);
    assert_eq!(peak(&profile(1)), 0.);
    drift(0, 115., 28., 600);
    assert!(peak(&profile(0)) < 0.002);
}
#[test]
fn shallow_ink_cannot_crest_above_its_available_depth_and_a_dry_tank_refills_still() {
    basin_reset();
    let key = 51 * 8;
    basin_pulse(key, 0.63, 800.);
    basin_step(key, 5., 0.4, 0.09);
    let limited = profile(key);
    assert!(peak(&limited) > 0.001 && peak(&limited) <= 0.265);
    assert!(limited.iter().sum::<f32>().abs() < 0.0001);
    basin_step(key, 5., 0., 0.05);
    drift(key, 5., 90., 500);
    assert_eq!(peak(&profile(key)), 0.);
}
