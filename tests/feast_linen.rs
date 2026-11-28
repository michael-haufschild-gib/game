use ninth_bell::circles::gluttony::feast::{
    feast_linen_coordinate as coord, feast_linen_finger as finger, feast_linen_moisture as wet,
    feast_linen_reset as hang, feast_linen_step as advance,
};
use ninth_bell::{
    drag_to, grab, load_begin, load_commit, load_value, prop, release, reset, save, save_len,
};

type Point = [f32; 2];
const FRAME: f32 = 1.0 / 60.0;
fn point(side: u32, i: usize) -> Point {
    [coord(side, i as u32, 0), coord(side, i as u32, 1)]
}
fn cut(side: u32) -> [Point; 49] {
    std::array::from_fn(|i| point(side, i))
}
fn gap(a: Point, b: Point) -> f32 {
    (a[0] - b[0]).hypot(a[1] - b[1])
}
fn changed(a: &[Point; 49], b: &[Point; 49]) -> f32 {
    a.iter()
        .zip(b)
        .map(|(x, y)| gap(*x, *y))
        .fold(0.0, f32::max)
}
fn frames(n: usize, rail: f32, rate: f32, flags: u32) {
    for _ in 0..n {
        advance(FRAME, rail, 454.6, rate, flags);
    }
}
fn on_print(side: u32, cell: usize, u: f32, v: f32) -> Point {
    // Interpolate the same two triangles a person sees on the projector.
    let base = point(side, cell);
    let diag = point(side, cell + 8);
    let other = point(side, if u >= v { cell + 1 } else { cell + 7 });
    std::array::from_fn(|i| {
        base[i] * (1. - u.max(v)) + diag[i] * u.min(v) + other[i] * (u - v).abs()
    })
}
fn eye() -> Point {
    on_print(1, 14, 12. / 71., (23. * 6. / 64.) - 2.)
}
fn chip() -> Point {
    on_print(0, 26, 80. * 6. / 85. - 5., 44. * 6. / 70. - 3.)
}
fn saved_machine() -> Vec<f32> {
    (0..save_len()).map(|i| save(i)).collect()
}

#[test]
fn the_live_runner_keeps_its_brass_eye_while_the_painted_hem_arrives_late() {
    reset(14);
    hang(prop(0, 1));
    frames(75, 452., 0., 0);
    let (before, wall) = (cut(1), cut(0));
    grab(0);
    drag_to(516., 256.);
    let rail = prop(0, 1);
    assert_eq!(rail, 516.);
    advance(FRAME, rail, 454.6, 0., 0);
    assert!(gap(eye(), [rail, 256.]) < 0.002);
    assert!((point(1, 4)[0] - before[4][0] - 64.).abs() < 0.002);
    let first = point(1, 46);
    assert!(
        first[0] < before[46][0] + 60.,
        "the crust at the hem moved as a rigid board"
    );
    release();
    frames(300, rail, 0., 0);
    assert!((point(1, 46)[0] - before[46][0] - 64.).abs() < 0.25);
    assert!(
        changed(&wall, &cut(0)) < 0.20,
        "a separate fixed curtain was hauled with the runner"
    );
}

#[test]
fn the_boys_nail_gathers_the_print_before_the_flake_withdraws_to_his_pocket() {
    hang(510.);
    frames(120, 510., 0., 0);
    let (rest, other) = (cut(0), cut(1));
    finger(469., 303., 1.);
    frames(30, 510., 0., 0);
    assert!(
        changed(&rest, &cut(0)) < 0.15,
        "a hand at his breast still pulled the pictured bread"
    );
    finger(450., 277., 1.);
    frames(16, 510., 0., 0);
    assert!(gap(chip(), [450., 277.]) < 0.01);
    assert!(
        changed(&rest, &cut(0)) > 0.40,
        "the nail landed without gathering the nearby threads"
    );
    finger(452.4, 280.2, 1.);
    frames(8, 510., 0., 0);
    assert!(gap(chip(), [452.4, 280.2]) < 0.40);
    assert_eq!(
        point(0, 6),
        rest[6],
        "the wall tack should carry his pressure"
    );
    finger(469., 303., 0.);
    frames(1, 510., 0., 0);
    assert!(
        changed(&rest, &cut(0)) > 0.20,
        "the fold vanished instantly under a withdrawing hand"
    );
    frames(260, 510., 0., 0);
    assert!(changed(&rest, &cut(0)) < 0.20 && changed(&other, &cut(1)) < 0.20);
}

#[test]
fn only_the_upper_lip_under_the_roof_drip_takes_water_then_the_loaded_hem_drains() {
    hang(452.);
    frames(150, 452., 0., 0);
    let dry = cut(1);
    frames(3, 452., 1., 0);
    assert!(wet(1, 0) > 0.10 && wet(1, 42) < 0.0001);
    frames(147, 452., 1., 0);
    let dark = wet(1, 42);
    assert!(dark > 0.18 && wet(1, 48) < dark * 0.1 && wet(0, 6) == 0.);
    assert!(
        point(1, 42)[1] > dry[42][1] + 0.12,
        "water did not load the material it darkened"
    );
    frames(12, 516., 1., 0);
    assert!(
        wet(1, 0) < wet(1, 42) && wet(1, 42) > dark * 0.45,
        "the hem went dry on opening the gap"
    );
    frames(280, 516., 1., 0);
    assert!(wet(1, 42) < 0.008 && wet(0, 48) == 0.);
}

#[test]
fn returning_to_a_saved_opening_shows_the_correct_print_immediately_without_a_stale_impulse() {
    reset(14);
    grab(0);
    drag_to(497., 256.);
    release();
    let saved = saved_machine();
    hang(452.);
    finger(450., 277., 1.);
    frames(25, 452., 1., 0);
    assert_eq!(saved_machine(), saved);
    reset(0);
    assert_eq!(load_begin(14), 1);
    for (i, n) in saved.iter().enumerate() {
        assert_eq!(load_value(i as u32, *n), 1);
    }
    assert_eq!(load_commit(), 1);
    let x = prop(0, 1);
    hang(x);
    assert_eq!(point(1, 48), [x + 69., 297.]);
    assert!(gap(eye(), [x, 256.]) < 0.002 && wet(1, 0) == 0.);
    let first = cut(1);
    advance(0.0, 516., 454.6, 1., 0);
    assert_eq!(
        cut(1),
        first,
        "a hidden or paused frame must not move the saved hem"
    );
    frames(1, 516., 0., 1);
    let quiet = cut(1);
    assert!((quiet[48][0] - first[48][0] - (516. - x)).abs() < 0.25);
    frames(1, 516., 0., 0);
    assert!(
        changed(&quiet, &cut(1)) < 0.35,
        "restoring movement threw the quiet cloth across the hatch"
    );
}

#[test]
fn parting_the_print_at_two_projection_rates_preserves_the_same_draining_fold() {
    let trace = |hz: u32| {
        hang(452.);
        let rate = hz as f32;
        for i in 1..=hz * 2 {
            let x = 452. + 64. * (i as f32 / rate).min(1.);
            advance(1. / rate, x, 454.6, 1., 0);
        }
        (cut(1), wet(1, 42))
    };
    let (slow, water) = trace(30);
    let (quick, other) = trace(60);
    assert!(changed(&slow, &quick) < 0.035 && (water - other).abs() < 0.001);
    assert!(gap(eye(), [516., 256.]) < 0.002);
}
