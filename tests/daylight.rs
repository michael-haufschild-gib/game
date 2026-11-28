use ninth_bell::{
    cancel,
    circles::treachery::side::daylight::{
        daylight_get as read, daylight_load_begin, daylight_load_end, daylight_load_value,
        daylight_point as point, daylight_reset, daylight_saved, daylight_sync,
    },
    count, drag_to, grab, inspect, meter,
    physics::traverse::{actor_get, actor_go, actor_reset, actor_tick, terrain, terrain_count},
    prop, release, reset, save, step, visit,
};
const KEEPER: u32 = 61;
fn load(fields: [f32; 6], frontier: u32) -> u32 {
    daylight_load_begin();
    for (i, v) in fields.into_iter().enumerate() {
        if daylight_load_value(i, v) == 0 {
            return 0;
        }
    }
    daylight_load_end(frontier)
}
fn home() {
    daylight_reset();
    reset(KEEPER);
    actor_reset(KEEPER as f32 * 960. + 245., 63. * 960. + 759.);
}
fn part(kind: u32) -> u32 {
    (0..count())
        .find(|&id| prop(id, 0) == kind as f32)
        .unwrap_or_else(|| panic!("missing daylight material {kind}"))
}
fn use_part(kind: u32) {
    inspect(part(kind) as i32);
}
fn place(id: u32, x: f32, y: f32) {
    grab(id as i32);
    drag_to(x, y);
    release();
}
fn light() {
    inspect(8);
    place(9, 743., 397.);
}
fn time(seconds: u32) {
    for _ in 0..seconds * 20 {
        step(0.05);
    }
}
fn walk(site: u32, x: f32) {
    let goal = site as f32 * 960. + x;
    let frames = (actor_get(0) - goal).abs() as usize + 360;
    actor_go(goal, 423., 1);
    for _ in 0..frames {
        actor_tick(1. / 60.);
        daylight_sync(site, u32::from(read(6) > 0.));
        if (actor_get(0) - goal).abs() < 0.5 {
            break;
        }
    }
    assert!((actor_get(0) - goal).abs() < 3.);
}
fn lower(site: u32) -> bool {
    (0..terrain_count(site)).any(|i| terrain(site, i, 3) > 463. && terrain(site, i, 0) == 0.)
}
#[test]
fn a_gloved_hand_can_hold_the_wet_lip_but_it_cannot_carry_its_weight() {
    home();
    light();
    use_part(2500);
    let corner = part(2503);
    let grip = (point(8, 0), point(8, 1));
    grab(corner as i32);
    drag_to(prop(part(2504), 1), prop(part(2504), 2));
    assert!(point(8, 1) < grip.1 - 20.);
    release();
    assert_eq!(prop(4, 4), 0.);
    assert!(read(7) as u32 & 1 != 0);
    assert!((point(8, 1) - grip.1).abs() < 0.1);
    let rope = part(2502);
    place(rope, 516., 403.);
    time(5);
    assert!((save(0) - 523.).abs() < 0.02 && read(8) > 0.);
    assert!((meter(2) - meter(10) - read(3)).abs() < 0.002 && meter(4) < 0.3);
    assert_eq!(meter(8), 0.);
    assert!(meter(0) < 0.05);
    place(rope, 374., 403.);
    time(6);
    assert!(point(8, 1) > grip.1 - 3. && meter(4) > 0.99 && read(8) == 0.);
    assert_eq!(prop(4, 4), 0.);
}
#[test]
fn either_side_drives_the_same_carriage_and_releases_the_same_proof_and_spoon() {
    home();
    light();
    use_part(2500);
    let cord = part(2502);
    place(cord, 505., 403.);
    time(4);
    let corner = part(2503);
    let hook = part(2504);
    grab(corner as i32);
    release();
    assert_eq!(prop(4, 4), 0.);
    place(corner, prop(hook, 1), prop(hook, 2));
    step(0.05);
    assert_eq!(prop(4, 4), 2.);
    assert!(read(7) as u32 & 2 != 0);
    grab(part(2503) as i32);
    drag_to(559., 427.);
    cancel();
    assert_eq!(prop(4, 4), 2.);
    use_part(2500);
    assert_eq!(read(0), 0.);
    assert!((prop(0, 1) - 523.).abs() < 0.1);
    place(0, 414., 284.);
    use_part(2500);
    assert!((prop(cord, 1) - (374. + 82. * 0.55)).abs() < 0.01);
    place(cord, 516., 403.);
    time(10);
    assert_eq!(meter(8), 1.);
    assert_eq!(meter(1), 1.);
    assert!(prop(5, 2) > 390. && prop(8, 4) == 2. && prop(part(2503), 5) == 0.);
    use_part(2500);
    assert!(prop(0, 6) == 0. && prop(1, 6) == 0.);
}
#[test]
fn both_real_landings_admit_both_directions_and_the_grey_press_walk_returns() {
    home();
    inspect(8);
    use_part(2501);
    assert_eq!(read(0), 0.);
    use_part(2500);
    assert!(lower(KEEPER));
    walk(KEEPER, 540.);
    assert!(actor_get(1) > 463.);
    use_part(2501);
    assert_eq!(read(0), 61.);
    walk(KEEPER, 716.);
    use_part(2501);
    assert!(!lower(KEEPER));
    use_part(2501);
    walk(KEEPER, 245.);
    use_part(2500);
    assert_eq!(read(0), 0.);
    visit(62);
    walk(62, 755.);
    use_part(2501);
    assert_eq!(read(0), 0.);
    daylight_sync(62, 1);
    use_part(2501);
    assert!(lower(62));
    walk(62, 462.);
    assert!(read(7) as u32 & 4 != 0 && actor_get(1) > 460.);
    walk(62, 256.);
    use_part(2500);
    assert_eq!(read(0), 0.);
}
#[test]
fn partial_exposure_and_service_floor_survive_reload_without_assigning_an_unseen_visit() {
    home();
    light();
    use_part(2500);
    place(part(2502), 483., 403.);
    step(0.1);
    time(1);
    let record = std::array::from_fn::<_, 6, _>(|i| daylight_saved(i as u32));
    let [side, wet, bend, rate, seen, beat] = record;
    assert!(wet < 1. && wet > 0.05);
    daylight_reset();
    assert!(!lower(61));
    assert_eq!(load([side, wet, bend, rate, seen, beat], 61), 1);
    assert!(lower(61));
    assert_eq!(read(7), 0.);
    assert_eq!(wet, read(1));
    assert_eq!(load([0., f32::NAN, bend, rate, 7., beat], 61), 0);
    assert_eq!(load([62., wet, bend, rate, 4., beat], 61), 0);
    assert_eq!(daylight_saved(0), side);
}

#[test]
fn holding_the_front_cart_through_the_spoon_fall_cannot_resurrect_the_voice_on_cancel_or_reload() {
    home();
    light();
    time(1);
    let warm = read(12);
    assert!(warm > 0.02);
    place(1, 541., 332.);
    grab(0);
    drag_to(590., 284.);
    time(10);
    assert!(meter(8) > 0. && save(5) == 1.);
    let cut = read(12);
    time(4);
    cancel();
    assert_eq!(meter(8), 1.);
    assert_eq!(save(5), 1.);
    assert_eq!(read(12), cut);
    reset(62);
    daylight_reset();
    daylight_sync(62, 1);
    assert_eq!(read(9), 1.);
    assert_eq!(read(7), 0.);
}
