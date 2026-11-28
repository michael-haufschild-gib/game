use ninth_bell::{
    drag_to, grab, inspect, load_begin_width, load_commit, load_value, meter, prop, release, reset,
    save, save_len, step,
};

const DT: f32 = 1. / 120.;

fn ticks(n: usize) {
    for _ in 0..n {
        step(DT);
    }
}

fn place(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}

fn dock(id: i32, other: u32) {
    place(id, prop(other, 1), prop(other, 2));
}

fn recall(data: &[f32]) -> u32 {
    assert_eq!(load_begin_width(15, data.len() as u32), 1);
    for (i, value) in data.iter().enumerate() {
        assert_eq!(load_value(i as u32, *value), 1);
    }
    load_commit()
}

fn record() -> Vec<f32> {
    (0..save_len()).map(|i| save(i)).collect()
}

fn water_in_channel() -> f32 {
    (13..19).map(|i| meter(i)).sum()
}

#[test]
fn lifting_a_loaded_basket_unweights_the_hook_without_leaving_its_flour_behind() {
    reset(15);
    place(5, 620., 392.);
    dock(1, 12);
    dock(2, 1);
    ticks(660);
    let loaded = meter(4);
    assert!((loaded - 0.60).abs() < 0.02);
    grab(1);
    drag_to(490., 310.);
    ticks(240);
    assert!((prop(2, 1) - 490.).abs() < 0.1);
    assert!(meter(4) < loaded * 0.04);
    drag_to(prop(12, 1), prop(12, 2));
    release();
    ticks(240);
    assert!((meter(4) - loaded).abs() < 0.02);
}

#[test]
fn the_closed_inlet_drains_the_water_already_in_each_reach_and_refills_from_upstream() {
    reset(15);
    place(5, 620., 392.);
    assert_eq!((meter(9), meter(6)), (0., 1.));
    for _ in 0..50 {
        let old = water_in_channel();
        let outlet = meter(6);
        step(DT);
        assert!((water_in_channel() - old + outlet * DT * 3.6).abs() < 0.00002);
    }
    assert!(meter(13) < 0.33 && meter(18) > 0.94);
    let in_transit = record();
    ticks(110);
    let dry_downstream = meter(6);
    assert_eq!(recall(&in_transit), 1);
    ticks(110);
    assert!((meter(6) - dry_downstream).abs() < 0.0001);
    ticks(900);
    assert!(meter(6) < 0.0001);
    place(5, 620., 325.);
    ticks(25);
    assert!(meter(13) > 0.45 && meter(6) < 0.002);
}

#[test]
fn a_husk_has_to_cross_the_mouth_of_a_hanging_coarse_sieve_to_be_caught() {
    reset(15);
    dock(1, 11);
    dock(0, 12);
    dock(3, 13);
    inspect(7);
    ticks(160);
    assert!(meter(11) > 0. && (25..41).any(|i| meter(i) > 0.55) && meter(1) == 0.);
    place(3, 377., 405.);
    ticks(240);
    assert!((25..41).all(|i| meter(i) == -1.));
    place(1, 355., 345.);
    dock(0, 11);
    dock(3, 13);
    inspect(7);
    ticks(36);
    assert!(meter(1) == 0. && (25..41).any(|i| meter(i) > 0.05));
    let travelling = record();
    ticks(145);
    let caught = meter(1);
    assert!(caught > 0.66);
    assert_eq!(recall(&travelling), 1);
    ticks(145);
    assert_eq!(caught, meter(1));
    grab(0);
    ticks(100);
    assert!(meter(1) == caught && (25..41).any(|i| meter(i) > 0.3));
    release();
}

#[test]
fn both_sampling_routes_wet_the_grain_while_the_three_densities_stay_distinguishable() {
    reset(15);
    dock(4, 10);
    assert_eq!((meter(7), meter(10)), (3., 0.));
    ticks(110);
    assert!(meter(8) > 0.99 && meter(10) > 0.9);
    inspect(7);
    assert_eq!((meter(7), meter(41)), (3., 2.));
    ticks(45);
    assert_eq!(meter(7), 3., "Taking a dry pinch must leave the distant glass alone.");
    let folded = record();
    inspect(8);
    assert_eq!(meter(41), 2., "The two sources must not become mixed in Mara's one fold.");
    inspect(7);
    assert_eq!((meter(7), meter(41)), (3., 0.));
    assert_eq!(recall(&folded), 1);
    inspect(10);
    ticks(45);
    let afloat = meter(8);
    assert!(afloat < 0.25 && meter(7) == 2. && meter(10) < 0.15);
    let damp = record();
    inspect(6);
    inspect(10);
    ticks(45);
    assert!(meter(8) > 0.4 && meter(8) < 0.5 && meter(10) > 0.25);
    assert_eq!(recall(&damp), 1);
    assert_eq!(meter(8), afloat);
    assert!(meter(7) == 2. && meter(10) < 0.15);
}

#[test]
fn lifting_each_loaded_net_carries_its_sack_and_label_and_cancel_sets_both_back() {
    reset(15);
    dock(0, 11);
    dock(3, 0);
    let home = (prop(3, 1), prop(7, 2));
    grab(0);
    drag_to(510., 356.);
    assert_eq!((prop(3, 1), prop(7, 1), prop(7, 2)), (510.,529.,353.));
    ninth_bell::cancel();
    assert_eq!((prop(3, 1), prop(7, 2)), home);
    dock(3, 10);
    assert_eq!((meter(7), prop(3, 1), prop(3, 2)), (2.,484.,367.));
    let beside_glass = record();
    dock(2, 10);
    assert!(prop(2, 1) < prop(3, 1) && prop(3, 1) == 484.);
    assert_eq!(recall(&beside_glass),1);
    assert_eq!(prop(7, 2), prop(3, 2) + 16.);
}

#[test]
fn opening_the_cut_empties_one_weighed_load_and_sends_it_to_the_oven_after_reload() {
    reset(15);
    dock(0, 11); dock(1, 12); dock(3, 13);
    inspect(7); ticks(300);
    dock(2, 1);
    ticks(350);
    inspect(6);
    assert_eq!(meter(12), 0., "An open inlet lifts the balance heel.");
    place(5,620.,392.);
    inspect(6);
    assert_eq!(meter(12), 0., "Closing the handle cannot instantly drain the scale.");
    ticks(640);
    inspect(6);
    assert_eq!((meter(12),meter(42),meter(43),meter(3)), (1.,0.,0.,0.));
    ticks(38);
    assert!(meter(42)>0.2 && meter(42)<0.7 && meter(43)==0.);
    ticks(200);
    let travelling=record();
    let x=meter(43);
    assert!(x>0.06 && x<0.30 && meter(4)<0.15 && prop(9,6)==1.);
    inspect(9);
    ticks(600);
    assert_eq!((meter(43),meter(3)),(1.,1.));
    assert_eq!(recall(&travelling),1);
    assert_eq!((meter(43),meter(3)),(x,0.));
    ticks(600);
    assert_eq!((meter(42),meter(43),meter(3)),(1.,1.,0.));
}

#[test]
fn a_millers_old_tag_survives_and_a_corrupt_loose_husk_cannot_replace_it() {
    reset(15);
    let old = [1., 2., 3., 1., 0., 0., 0.87, 0.60, 1., 1., 0., 1., 0.48];
    assert_eq!(recall(&old), 1);
    assert!(meter(1) == 0.87 && meter(12) == 1. && prop(9, 6) == 1.);
    assert!((25..41).all(|i| meter(i) < 0.));
    inspect(9);
    assert_eq!(meter(3), 1.);
    let mut invalid = record();
    invalid[26] = 1.7;
    assert_eq!(recall(&invalid), 0);
    assert!(meter(3) == 1. && meter(1) == 0.87);
}

#[test]
fn a_previous_wet_sample_and_live_race_resume_without_putting_a_new_pinch_in_the_apron() {
    reset(15);
    dock(2, 10);
    place(2, 294., 400.);
    dock(3, 13);
    inspect(7);
    ticks(100);
    let previous = record()[..43].to_vec();
    let old_grain = meter(8);
    assert!(previous[26..42].iter().any(|x| *x >= 0.));
    inspect(8);
    assert_eq!(recall(&previous), 1);
    assert_eq!((meter(7), meter(8), meter(41)), (1., old_grain, 0.));
    let mut invalid = record();
    invalid[44] = 0.5;
    assert_eq!(recall(&invalid), 0, "Flour cannot have left a sack whose cut is still sealed.");
    assert_eq!(meter(11), 1.);
}
