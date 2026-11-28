use ninth_bell::physics::surface::{
    surface_count, surface_disturb, surface_disturb_at, surface_height, surface_height_at,
    surface_reset, surface_rows, surface_tick,
};

fn advance(frames: usize) {
    for _ in 0..frames {
        surface_tick(1.0 / 60.0);
    }
}

fn elevations() -> impl Iterator<Item = f32> {
    (0..surface_rows()).flat_map(|row| {
        (0..surface_count()).map(move |cell| {
            let x = (cell as f32 + 0.5) * 960.0 / surface_count() as f32;
            let z = (row as f32 + 0.5) * 150.0 / surface_rows() as f32;
            surface_height_at(x, z)
        })
    })
}

#[test]
fn a_shore_impact_travels_to_a_distant_float_and_preserves_volume() {
    surface_reset();
    surface_disturb(315.0, 38.0);
    advance(3);
    assert!(surface_height(315.0).abs() > 1.0, "stone made no wake");
    assert!(
        surface_height(435.0).abs() < 0.01,
        "distant water moved too early"
    );
    advance(62);
    assert!(
        surface_height(435.0).abs() > 0.1,
        "the travelling crest missed the float"
    );
    assert!(
        elevations().sum::<f32>().abs() < 0.001,
        "the impact created water"
    );
}

#[test]
fn a_touch_near_the_viewer_creates_a_radial_wave_that_reaches_the_back_wall_later() {
    surface_reset();
    surface_disturb_at(420.0, 114.0, 32.0);
    advance(3);
    assert!(surface_height_at(420.0, 114.0).abs() > 0.5);
    assert!(surface_height_at(420.0, 34.0).abs() < 0.01);
    advance(38);
    assert!(
        surface_height_at(420.0, 34.0).abs() > 0.09,
        "wake never travelled in depth"
    );
    assert!(
        surface_height_at(500.0, 114.0).abs() > 0.09,
        "wake never travelled sideways"
    );
}

#[test]
fn the_canal_settles_after_a_load_and_discards_invalid_input() {
    surface_reset();
    surface_disturb(400.0, 42.0);
    advance(12);
    let initial = elevations().map(f32::abs).fold(0.0, f32::max);
    surface_tick(f32::INFINITY);
    surface_disturb(f32::NAN, 20.0);
    advance(900);
    let settled = elevations().map(f32::abs).fold(0.0, f32::max);
    assert!(settled < initial * 0.05, "abandoned water should settle");
    surface_reset();
    assert!(
        elevations().all(|height| height == 0.0),
        "old wake crossed the reset"
    );
}

#[test]
fn scrolling_retains_a_ripple_under_its_world_location() {
    use ninth_bell::physics::surface::{surface_follow, surface_origin};
    surface_reset();
    surface_disturb_at(700.0, 57.0, 28.0);
    advance(3);
    let crest = surface_height_at(700.0, 57.0);
    surface_follow(850.0);
    assert!(
        surface_origin() > 300.0,
        "the simulated window must follow the camera"
    );
    assert!((surface_height_at(700.0, 57.0) - crest).abs() < 0.0001);
    assert!(surface_height_at(1150.0, 57.0).abs() < 0.001);
}
