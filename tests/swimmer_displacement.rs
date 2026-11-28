use ninth_bell::physics::surface::{
    surface_count, surface_disturb_at, surface_follow, surface_height, surface_height_at,
    surface_reset, surface_rows, surface_tick,
};
use ninth_bell::physics::traverse::{
    actor_get, actor_go, actor_reset, actor_restore, actor_tick, body_restore_on, guide_get,
    guide_reset, guide_step, ride,
};

const ROOM: f32 = 28. * 960.;
const WEST: f32 = ROOM + 456.;
const EAST: f32 = ROOM + 615.;
const LIMIT: f32 = ROOM + 900.;
const DT: f32 = 1. / 120.;

fn launch() {
    surface_reset();
    surface_follow(ROOM + 480.);
    actor_reset(WEST, LIMIT);
    guide_reset(EAST, LIMIT);
}

fn step_together() {
    actor_tick(DT);
    guide_step(DT, EAST, 422., LIMIT);
    surface_tick(DT);
}

fn sheet() -> impl Iterator<Item = f32> {
    (0..surface_rows()).flat_map(|r| {
        (0..surface_count()).map(move |c| {
            surface_height_at(ROOM + (c as f32 + 0.5) * 7.5, (r as f32 + 0.5) * 6.25)
        })
    })
}

#[test]
fn a_wave_arrives_from_beside_each_swimmer_and_moves_only_that_body_first() {
    type BodyReading = extern "C" fn(u32) -> f32;
    let receivers: [(f32, BodyReading, BodyReading); 2] = [
        (WEST, actor_get, guide_get),
        (EAST, guide_get, actor_get),
    ];
    for (source, wet, other) in receivers {
        launch();
        let mut excursion = 0_f32;
        let mut local_crest = 0_f32;
        let mut change_in_draft = 0_f32;
        for frame in 0..66 {
            if [0, 6, 12].contains(&frame) {
                surface_disturb_at(source + 23., 5., -31.);
            }
            step_together();
            local_crest = local_crest.max((wet(19) - wet(9)).abs());
            excursion = excursion.max((wet(1) - 422.).abs());
            change_in_draft = change_in_draft.max((wet(1) - wet(19) - 26.).abs());
            assert!((wet(19) - (wet(9) - surface_height(source))).abs() < 0.001);
            assert!((other(1) - 422.).abs() < 0.05, "the far body moved before the travelling wave");
        }
        assert!(local_crest > 1. && excursion > 0.25);
        assert!(change_in_draft > 0.1, "the swimmer needs inertia against the changing surface");
        assert_eq!(wet(9), 396.);
    }
}

#[test]
fn a_vertical_dive_rearranges_the_water_holds_the_deep_aim_and_can_climb_to_the_pier() {
    launch();
    actor_go(WEST, 488., 0);
    let mut pulse = 0_f32;
    for _ in 0..420 {
        step_together();
        pulse = pulse.max(surface_height(WEST).abs()).max(surface_height(WEST + 16.).abs());
        assert!(actor_get(1) <= 502.);
    }
    assert!(pulse > 0.10, "the moving trunk must disturb water even without any JS wrist");
    assert!((actor_get(1) - 488.).abs() < 0.15, "the underwater destination moved with the surface");
    assert!(sheet().sum::<f32>().abs() < 0.003, "the body added water to the sealed sheet");
    let feet = actor_get(1);
    surface_reset();
    surface_follow(ROOM + 480.);
    actor_restore(WEST, feet, LIMIT);
    assert_eq!(actor_get(4), 7.);
    assert_eq!(actor_get(1), feet);
    assert!(sheet().all(|h| h == 0.), "loading feet must not strike the pool");
    actor_go(ROOM + 533., 390., 0);
    for _ in 0..490 { step_together(); }
    assert!((actor_get(0) - ROOM - 533.).abs() < 0.1 && (actor_get(1) - 390.).abs() < 0.1);
}

#[test]
fn two_resting_bodies_do_no_work_and_browsing_another_pool_cannot_move_them() {
    launch();
    for _ in 0..240 { step_together(); }
    assert!(sheet().all(|h| h == 0.));
    assert_eq!([actor_get(18),guide_get(18)],[0.,0.]);
    let other = ROOM + 960.;
    surface_follow(other + 480.);
    surface_disturb_at(other + 456., 4., -41.);
    for _ in 0..36 { step_together(); }
    assert!(surface_height(other + 456.).abs() > 0.1);
    assert_eq!([actor_get(1), guide_get(1)], [422., 422.]);
    assert_eq!([actor_get(19), guide_get(19)], [396., 396.]);
}

#[test]
fn a_dry_passenger_follows_the_loaded_gunwale_above_the_same_pool() {
    launch();
    ninth_bell::reset(28);
    let midship = (ride(28, 1) + ride(28, 2)) * 0.5;
    let unloaded = (ride(28, 3) + ride(28, 4)) * 0.5;
    body_restore_on(0, midship, unloaded, LIMIT, 29);
    for _ in 0..30 {
        step_together();
    }
    let loaded = (ride(28, 3) + ride(28, 4)) * 0.5;
    assert!(loaded > unloaded + 1.);
    assert!((actor_get(1) - loaded).abs() < 0.01);
    assert_eq!([actor_get(4), actor_get(11)], [0., 29.]);
    assert_eq!(actor_get(19), 396.);
    assert!(sheet().all(|h| h == 0.), "dry feet struck the water through the hull");
}
