use ninth_bell::arcs::supper::{
    supper_joint, supper_load_begin, supper_load_end, supper_load_value, supper_read, supper_reset,
};
use ninth_bell::{cancel, count, drag_to, grab, inspect, prop, release, reset, step};

fn id(kind: u32) -> u32 {
    for i in 0..count() {
        if prop(i, 0) == kind as f32 {
            return i;
        }
    }
    panic!("Supper fixture {kind} is absent from this station")
}
fn move_part(kind: u32, x: f32, y: f32) {
    let n = id(kind);
    grab(n as i32);
    assert_eq!(prop(n, 4), 1.);
    drag_to(x, y);
    release();
}
fn onto(kind: u32, target: u32) {
    let n = id(target);
    move_part(kind, prop(n, 1), prop(n, 2));
}
fn touch(kind: u32) {
    inspect(id(kind) as i32);
}
fn simmer(frames: usize) {
    for _ in 0..frames {
        step(1. / 60.);
    }
}
fn bake(fat: bool) {
    reset(15);
    move_part(1200, 107., 348.);
    move_part(1202, if fat { 204. } else { 239. }, 346.);
    assert_eq!(supper_read(1), if fat { 1. } else { 2. });
    reset(17);
    ninth_bell::physics::traverse::actor_reset(17. * 960. + 115., 18. * 960.);
    onto(1221, 1205);
    move_part(1203, 151., 392.);
    simmer(360);
    onto(1204, 1205);
}
fn meal(first: u32) {
    bake(first == 1206);
    onto(1204, first);
    onto(1204, 1205);
    onto(1204, if first == 1206 { 1207 } else { 1206 });
    assert_eq!(supper_read(5), 3.);
}
fn recovered(scene: u32, fields: &[f32]) -> u32 {
    supper_load_begin();
    for (i, f) in fields.iter().enumerate() {
        assert_eq!(supper_load_value(i, *f), 1);
    }
    supper_load_end(scene)
}
fn record() -> Vec<f32> {
    (0..20).map(|index| supper_read(index)).collect()
}
#[test]
fn the_cook_can_wring_overwet_crumbs_before_forming_the_carters_dumplings() {
    supper_reset();
    reset(15);
    move_part(1202, 240., 346.);
    assert_eq!(supper_read(1), 0.);
    assert_eq!(supper_read(40), 2.);
    let milk = id(1200);
    grab(milk as i32);
    drag_to(134., 348.);
    assert!(supper_read(20) > 0.9);
    cancel();
    assert!(supper_read(0) < 0.2);
    move_part(1200, 134., 348.);
    move_part(1202, 158., 357.);
    assert_eq!(supper_read(40), 3.);
    move_part(1201, 139., 334.);
    move_part(1202, 240., 346.);
    assert_eq!(supper_read(1), 2.);
}

#[test]
fn a_short_pass_survives_reopening_and_a_full_return_stroke_keeps_its_print() {
    supper_reset();
    reset(15);
    move_part(1200, 107., 348.);
    move_part(1202, 177., 357.);
    assert_eq!((supper_read(1), supper_read(40)), (0., 38.));
    let part = record();
    supper_reset();
    assert_eq!(recovered(15, &part), 1);
    let pin = id(1202);
    assert!((prop(pin, 1) - 177.).abs() < 0.01 && supper_read(45) > 0.20);
    grab(pin as i32);
    drag_to(239., 357.);
    drag_to(169., 357.);
    assert!(supper_read(21) == 2. && supper_read(45) > 0.92);
    cancel();
    assert_eq!(record(), part);
    grab(pin as i32);
    drag_to(239., 357.);
    drag_to(169., 357.);
    release();
    assert_eq!((supper_read(1), supper_read(40)), (2., 5.));
    assert!((prop(pin, 1) - 169.).abs() < 0.01);
    move_part(1202, 171., 357.);
    assert_eq!((supper_read(1), supper_read(40)), (2., 39.));
    let rolled = record();
    let mut reversed = rolled.clone();
    reversed[18] = 1.;
    assert_eq!(recovered(15, &reversed), 0);
    assert_eq!(record(), rolled);
    assert_eq!(recovered(15, &rolled[..17]), 1);
    assert_eq!(supper_read(1), 2.);
    assert!((prop(pin, 1) - 220.).abs() < 0.01);
}
#[test]
fn excessive_heat_rejects_the_skimmer_and_two_mouthfuls_survive_an_interrupted_meal() {
    supper_reset();
    reset(15);
    move_part(1200, 107., 348.);
    move_part(1202, 239., 346.);
    reset(17);
    ninth_bell::physics::traverse::actor_reset(17. * 960. + 115., 18. * 960.);
    onto(1221, 1205);
    onto(1204, 1205);
    assert_eq!(supper_read(4), 0.);
    move_part(1203, 167., 392.);
    simmer(260);
    onto(1204, 1205);
    assert_eq!(supper_read(40), 8.);
    move_part(1203, 147., 392.);
    onto(1204, 1205);
    onto(1204, 1207);
    assert_eq!(supper_read(5), 2.);
    assert_eq!(supper_read(6), 2.);
    let fields = record();
    supper_reset();
    assert_eq!(recovered(17, &fields), 1);
    onto(1204, 1205);
    onto(1204, 1207);
    assert_eq!(supper_read(4), 1., "He still holds the chip out to Ada");
    onto(1204, 1206);
    assert_eq!(supper_read(5), 3.);
}
#[test]
fn two_shoulders_need_a_balanced_moment_on_the_rise_and_the_same_sling_supports_the_injured_stagehand()
 {
    supper_reset();
    meal(1206);
    reset(21);
    onto(1212, 1214);
    move_part(1216, 310., 358.);
    assert_eq!(supper_read(40), 18.);
    assert!(supper_read(11) < 0.1);
    assert_eq!(supper_read(13), 0.);
    move_part(1215, 106. + 103. * supper_read(43), 306.);
    move_part(1216, 183., 356.);
    let soles = [supper_joint(21, 0, 1), supper_joint(21, 1, 1)];
    assert!(soles[0] - soles[1] > 7.);
    for i in 0..2 {
        let reach = supper_joint(21, i, 1) - supper_joint(21, i, 3);
        assert!((44.0..60.0).contains(&reach));
        assert_eq!((supper_joint(21, i, 0) - supper_joint(21, i, 2)).abs(), 10.);
    }
    move_part(1216, 310., 350.);
    touch(1217);
    assert_eq!(supper_read(13), 2.);
    reset(32);
    move_part(1218, 270., 347.);
    assert_eq!(supper_read(14), 0.);
    onto(1219, 1222);
    move_part(1218, 270., 347.);
    assert_eq!(supper_read(14), 1.);
    assert_eq!(supper_read(40), 34.);
}
#[test]
fn the_wheel_holds_a_different_distribution_and_a_lidded_can_then_delivers_live_embers() {
    supper_reset();
    meal(1207);
    reset(19);
    move_part(1208, 192., 299.);
    let liters = supper_read(41) * 2.9 + supper_read(42) * 2.45;
    assert!((liters - 3.2).abs() < 0.001);
    reset(21);
    onto(1212, 1213);
    move_part(1216, 310., 352.);
    assert_eq!(supper_read(40), 20.);
    assert!(supper_read(11) < 0.6);
    move_part(1216, 110., 355.);
    reset(19);
    onto(1209, 1210);
    reset(21);
    move_part(1216, 310., 355.);
    touch(1217);
    assert_eq!(supper_read(13), 1.);
    let fields = record();
    let mut forged = fields.clone();
    forged[9] = 2.;
    assert_eq!(recovered(22, &forged), 0);
    assert_eq!(record(), fields);
    supper_reset();
    assert_eq!(recovered(22, &fields), 1);
    reset(32);
    assert_eq!(prop(id(1219), 5), 0.);
    move_part(1218, 270., 345.);
    assert_eq!(supper_read(40), 33.);
}
