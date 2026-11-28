use ninth_bell::circles::lust::side::windwalk::{windwalk_get, windwalk_restore};
use ninth_bell::physics::traverse::windfolk::{
    windfolk_get, windfolk_reset, windfolk_restore, windfolk_step,
};
use ninth_bell::{count, drag_to, grab, prop, release, visit};

const BERTH: f32 = 13. * 960. + 61.;
const MARA: f32 = 13. * 960. + 190.;
const DT: f32 = 1. / 60.;

fn tail() -> i32 {
    let Some(id) = (0..count()).find(|id| prop(*id, 0) == 1605.) else {
        panic!("The return line is missing from its pulley")
    };
    id as i32
}
fn arrive(seconds: u32) {
    for _ in 0..60 * seconds {
        windfolk_step(DT, MARA, 13);
    }
}
fn haul(start: f32, stop: f32) {
    grab(tail());
    for i in 1..=90 {
        let stroke = start + (stop - start) * i as f32 / 90.;
        drag_to(172. + 75. * stroke, 364.);
        windfolk_step(DT, MARA, 13);
    }
    release();
}

fn miss_the_boat(branch: u32, passenger: usize) {
    windwalk_restore(1., 3 + 4 * branch, 0., 0., 0., 13);
    windfolk_reset(12. * 960. + 130., 13);
    visit(13);
    haul(0., 1.);
    arrive(36);
    assert_eq!(
        windwalk_get(14),
        0.,
        "An empty chair cannot deliver a person or pot"
    );
    assert!(windfolk_get(passenger, 0) < BERTH - 12.);
    assert!(
        (windfolk_get(1, 0) - BERTH - 113.).abs() < 2.,
        "Rosina can reach the other working boards"
    );
}
fn load_and_reopen(branch: u32, passenger: usize) {
    haul(1., 0.);
    arrive(3);
    assert_eq!(
        windwalk_get(15),
        1.,
        "The passenger must be standing on the seat before departure"
    );
    haul(0., 0.5);
    let pos: [(f32, f32); 3] = std::array::from_fn(|i| (windfolk_get(i, 12), windfolk_get(i, 13)));
    assert!((pos[passenger].0 - BERTH - 47.5).abs() < 3.);
    let stroke = windwalk_get(3);
    assert_eq!(windwalk_restore(1., 3 + 4 * branch, stroke, 0., 0., 13), 1);
    windfolk_reset(MARA, 13);
    for (i, (x, y)) in pos.into_iter().enumerate() {
        assert_eq!(windfolk_restore(i, x, y, 13), 1);
    }
    assert_eq!(
        windwalk_get(15),
        1.,
        "The same boots remain on the partly returned chair after reload"
    );
    haul(0.5, 1.);
    assert_eq!(windwalk_get(14), 1.);
    arrive(2);
    haul(1., 0.);
}
#[test]
fn the_running_stage_must_collect_its_passenger_and_unload_them_beside_rosina() {
    for (branch, passenger) in [(1, 0), (2, 2)] {
        miss_the_boat(branch, passenger);
        load_and_reopen(branch, passenger);
        assert!(
            (windfolk_get(passenger, 0) - BERTH - 105.).abs() < 2.,
            "The passenger stays at the landing after sending the empty chair back"
        );
        assert_eq!(windwalk_get(15), 0.);
        assert_eq!(windwalk_get(14), 1.);
    }
}
