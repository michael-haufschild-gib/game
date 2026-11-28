use ninth_bell::{drag_to,grab,inspect,load_begin_width,load_commit,load_value,meter,prop,release,reset,step,visit};

fn move_to(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x,y);
    release();
}

fn turn(n: u32) {
    for _ in 0..n { step(1./60.); }
}

fn old(record: &[f32;8]) {
    assert_eq!(load_begin_width(39,8),1);
    for (i,v) in record.iter().enumerate() {
        assert_eq!(load_value(i as u32,*v),1);
    }
    assert_eq!(load_commit(),1);
}

#[test]
fn distinct_submerged_lines_refract_at_distinct_surface_points_and_require_a_person_at_the_hood() {
    reset(39);
    move_to(0,358.,256.);
    move_to(1,338.,362.6);
    turn(900);
    let line=prop(6,2);
    assert!((line-prop(7,2)).abs()<1.);
    inspect(10);
    assert_eq!(meter(7),0.);
    move_to(2,512.,253.);
    turn(600);
    assert_eq!((meter(7),meter(19)),(0.,1.));
    for (real_x,y,field) in [(448.,382.,9),(458.,390.,11)] {
        let opening=prop(2,1);
        let joint=meter(field);
        let sin_air=(opening-joint)/(opening-joint).hypot(line-253.);
        let sin_water=(joint-real_x)/(joint-real_x).hypot(y-line);
        assert!((sin_air-1.333*sin_water).abs()<0.001);
        assert!(meter(field+1)>line && meter(field+1)<y);
    }
    assert_ne!(meter(9),meter(11));
    inspect(10);
    assert_eq!(meter(7),1.);
}

#[test]
fn dry_and_wet_testimony_remain_separate_after_filing_and_on_a_walk_back_from_the_hand() {
    reset(39);
    old(&[1.,0.505,0.66,512.,349.,383.,0.,0.]);
    inspect(5);
    assert_eq!(meter(3),0.);
    inspect(10);
    inspect(5);
    assert_eq!(meter(3),0.);
    move_to(0,300.,256.);
    move_to(1,338.,336.);
    turn(250);
    assert_eq!((meter(10),meter(12)),(382.,390.));
    move_to(4,638.,367.);
    inspect(5);
    assert_eq!(meter(3),0.);
    move_to(4,638.,383.);
    inspect(5);
    assert_eq!(meter(3),1.);
    visit(40);
    visit(39);
    assert!(prop(5,6)==1. && prop(3,6)==0. && prop(4,6)==0.);
    move_to(1,338.,390.);
    move_to(0,358.,256.);
    turn(200);
    assert!(meter(7)==1. && meter(3)==1. && meter(12)<381.);
    assert_eq!((prop(3,2),prop(4,2)),(349.,383.));
}

#[test]
fn a_late_reader_retains_a_recorded_wet_observation_and_an_old_wet_filed_folio() {
    reset(39);
    old(&[0.,0.,0.66,512.,317.,407.,1.,0.]);
    assert!(meter(7)==1. && prop(5,6)==0.);
    old(&[0.,0.,0.66,512.,349.,383.,1.,1.]);
    assert!(meter(3)==1. && prop(5,6)==1. && meter(18)==0.);
    move_to(2,408.,253.);
    assert!(meter(19)==0. && meter(3)==1. && prop(5,6)==1.);
}
