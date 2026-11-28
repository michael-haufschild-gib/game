use ninth_bell::{drag_to, grab, meter, prop, release, reset, step};

fn place(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x,y);
    release();
}

fn wait(frames: u16) {
    for _ in 0..frames {
        step(1. / 60.);
    }
}

#[test]
fn either_cork_can_float_in_either_chamber_and_keeps_its_base_in_the_water() {
    reset(46);
    place(1,492.,397.);
    place(0,631.,397.);
    assert_eq!(prop(1,2),397.);
    place(2,343.,403.);
    wait(120);
    assert!(meter(9)<370. && meter(10)>405.);
    assert!((prop(1,2)+7.-meter(9)-3.).abs()<0.01);
    assert_eq!(prop(0,2),397.);
    let stock=meter(12);
    place(2,343.,355.);
    place(3,552.,354.);
    assert!(meter(11)>0.35 && meter(6)==0.);
    wait(65);
    assert!(meter(12)>stock+0.20 && meter(10)<400.);
    assert!((prop(0,2)+7.-meter(10)-3.).abs()<0.01);
    assert!((prop(1,2)+7.-meter(9)-3.).abs()<0.01);
    place(3,552.,406.);
    let both=[meter(9),meter(10),meter(12)];
    wait(60);
    assert_eq!([meter(9),meter(10),meter(12)],both);
    assert_eq!(meter(11),0.);
}
