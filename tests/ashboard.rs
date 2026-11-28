use ninth_bell::circles::violence::side::ashboard::{
    ashboard_floor, ashboard_load_begin, ashboard_load_end, ashboard_load_value,
    ashboard_read as read, ashboard_reset, ashboard_saved, ashboard_step,
};
use ninth_bell::{cancel, count, drag_to, grab, inspect, meter, prop, release, reset, step, visit};
const START: f32 = 42. * 960. + 673.;
const WASH: f32 = 44. * 960. + 754.;
fn part(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}
fn local(kind: u16) -> i32 {
    let Some(id) = (0..count()).find(|&i| prop(i, 0) == f32::from(kind)) else {
        panic!("No board fixture {kind}")
    };
    id as i32
}
fn advance(frames: u32, actor: f32, front: u32) {
    for _ in 0..frames {
        step(1. / 60.);
        ashboard_step(1. / 60., actor, front);
    }
}
fn bank() {
    ashboard_reset();
    reset(42);
    part(1, prop(5, 1), prop(5, 2));
    part(2, 310., 403.);
    advance(250, START, 42);
}
fn launch() {
    bank();
    part(0, prop(3, 1) + 17.4, prop(0, 2));
    advance(320, START, 42);
    inspect(6);
    advance(90, START, 43);
}
fn shed() {
    launch();
    visit(44);
    for _ in 0..3300 {
        advance(1, read(1) + 200., 44);
        if read(0) == 3. {
            return;
        }
    }
    panic!("The boy did not bring the board to the wash");
}
fn remember() -> [f32; 16] {
    std::array::from_fn(|i| ashboard_saved(i as u32))
}
fn reopen(fields: [f32; 16], front: u32) -> u32 {
    ashboard_load_begin();
    for (i, n) in fields.into_iter().enumerate() {
        assert_eq!(ashboard_load_value(i as u32, n), 1);
    }
    ashboard_load_end(front)
}
fn carry_beneath_beam() -> f32 {
    let mut last = read(1);
    let mut passed_low_beam = false;
    for _ in 0..1800 {
        advance(1, last + 180., 43);
        assert!(
            (read(1) - last).abs() < 2.,
            "the carrying child jumped a distance"
        );
        last = read(1);
        let local = last - 43. * 960.;
        if (160. ..220.).contains(&local) {
            let roof = 380. + 4. * (local - 159.) / 65.;
            assert!(read(20) > 24. && read(14) - 36.5 * read(15).sin().abs() > roof + 2.);
            passed_low_beam = true;
        }
    }
    assert!(passed_low_beam);
    last
}
#[test]
fn the_boy_refuses_the_heeled_plank_then_shoulders_the_same_notched_board_across_a_real_grade() {
    bank();
    advance(120, START, 43);
    assert!(meter(4) > 0.4);
    assert_eq!(read(0), 0.);
    launch();
    let first = read(13);
    advance(50, START + 230., 43);
    assert!(read(13) > first + 15. && read(14) > 341.);
    let last = carry_beneath_beam();
    assert!(last > 43. * 960. + 815. && last < 44. * 960.);
    assert!(ashboard_floor(43. * 960. + 803.) < ashboard_floor(43. * 960. + 788.) - 8.);
    let travel = remember();
    assert_eq!(reopen(travel, 43), 1);
    assert_eq!(read(1), last);
}
#[test]
fn the_two_loaded_bearings_keep_the_engraved_end_dry_and_the_worker_takes_it_at_the_final_tread() {
    shed();
    part(local(2600), 742., 391.);
    part(local(2601), 701., 363.);
    advance(300, WASH, 44);
    assert_eq!(read(11), 1.);
    assert!(read(7) < 0.25 && read(9) > 0.85);
    advance(950, 45. * 960. + 52., 45);
    assert_eq!(read(0), 8.);
    assert!(read(1) > 45. * 960. && read(14) > 418.);
    assert_eq!(reopen(remember(), 45), 1);
    assert_eq!(read(11), 1.);
}
#[test]
fn the_first_gritty_wash_prints_the_end_then_the_released_bearing_lets_him_give_her_both_places() {
    shed();
    part(0, 403., 403.);
    part(1, 404., 377.);
    advance(350, WASH, 44);
    assert_eq!(read(10), 1.);
    assert!(read(7) > 0.25 && read(11) == 0.);
    let stain = read(7);
    grab(local(2601));
    drag_to(701., 363.);
    advance(220, WASH, 44);
    assert!(read(9) > 0.90 && read(6) < 0.087 && read(11) == 0.);
    cancel();
    assert!(read(4) < 0.2 && read(7) >= stain);
    part(2, 581., 352.);
    advance(430, WASH, 44);
    inspect(3);
    assert_eq!(meter(3), 1.);
    advance(240, WASH, 45);
    assert_eq!(read(11), 2.);
    assert!(read(7) >= stain);
    let durable = remember();
    let mut corrupt = durable;
    corrupt[8] = 2.;
    assert_eq!(reopen(corrupt, 45), 0);
    let mut denied = durable;
    denied[12] = 1.;
    assert_eq!(reopen(denied, 45), 0);
    assert_eq!(remember(), durable);
}
#[test]
fn the_worker_physically_gathers_her_foot_from_the_local_water_and_the_wedge_can_be_withdrawn() {
    ashboard_reset();
    reset(44);
    let mut submerged = false;
    for _ in 0..220 {
        advance(1, WASH, 44);
        let y = 431. - 30. * read(17);
        if y >= read(19) {
            submerged = true;
        }
        if submerged && y < read(19) - 10. {
            break;
        }
    }
    assert!(submerged && 431. - 30. * read(17) < read(19) - 10.);
    let start = read(4);
    grab(local(2601));
    drag_to(701., 363.);
    assert!(read(4) > 0.95);
    let during = remember();
    cancel();
    assert_eq!(read(4), start);
    assert_eq!(reopen(during, 44), 1);
    assert_eq!(read(4), start);
}
