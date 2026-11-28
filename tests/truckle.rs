use ninth_bell::physics::traverse::actor_reset;
use ninth_bell::circles::violence::side::truckle::{
    truckle_floor, truckle_load_begin, truckle_load_end, truckle_load_value, truckle_read as f,
    truckle_reset, truckle_tick,
};
use ninth_bell::{cancel, count, drag_to, grab, inspect, prop, release, reset, visit};
const SEAM: f32 = 46. * 960.;
fn key(k: u16) -> i32 {
    (0..count()).find(|&i| prop(i,0)==f32::from(k)).unwrap_or_else(|| panic!("missing shelter fitting {k}")) as i32
}
fn handle(k:u16)->(f32,f32) {
    let i=key(k) as u32;
    (prop(i,1),prop(i,2))
}
fn hand(scene:u32,x:f32) {actor_reset(scene as f32*960.+x-14.,SEAM+950.);}
fn frames(n:u16) {for _ in 0..n {truckle_tick(1./60.);}}
fn push(scene:u32,k:u16,x:f32) {
    let id=key(k);
    let (start,y)=handle(k);
    hand(scene,start);grab(id);assert_eq!(prop(id as u32,4),1.);
    for frame in 1_u16..=60 {
        let here=start+(x-start)*f32::from(frame)/60.;
        hand(scene,here);drag_to(here,y);truckle_tick(1./60.);
    }
    release();
}
fn lift_cup(scene:u32,cancelled:bool) {
    let (start,_)=handle(4005);
    let (x,y)=handle(4006);
    hand(scene,start);grab(key(4005));assert_eq!(prop(key(4005) as u32,4),1.);
    hand(scene,x);drag_to(x,y);
    if cancelled {cancel();} else {release();}
}
fn restore(values:[f32;12],frontier:u32)->u32 {
    truckle_load_begin();
    for (i,v) in values.into_iter().enumerate() {assert_eq!(truckle_load_value(i,v),1);}
    truckle_load_end(frontier)
}
fn set()->[f32;12] {std::array::from_fn(|i| f(i))}
fn opening() {
    truckle_reset();reset(45);
    let (x,_)=handle(4000);hand(45,x);inspect(key(4000));
    assert_eq!(f(0),1.);
    assert_eq!(f(14)+5.,truckle_floor(f(1)-9.));
}
fn descend() {
    push(45,4001,914.);
    frames(250);
    assert_eq!(f(4),1.,"Rocco bears weight only at the half-landing");
    push(45,4001,934.);
    frames(165);
    assert_eq!(f(18),1.);
}
#[test]
fn the_sloping_channels_and_rope_catch_the_unbraked_bed_then_release_its_passenger() {
    opening();
    assert!(truckle_floor(-81.)<truckle_floor(-61.));
    assert_eq!(truckle_floor(-61.),truckle_floor(-49.));
    assert!(truckle_floor(-49.)<truckle_floor(-27.));
    hand(45,670.);grab(key(4001));
    assert_eq!(prop(key(4001) as u32,4),0.,"A hand cannot brake the next room from a distance");
    push(45,4001,934.);frames(420);
    assert!(f(5)<0.7,"Tea from the spill must be lost");
    assert!(f(1) < -76. && f(4) == 0.);
    assert!(truckle_floor(-61.)>f(15),"the rear wheels still occupy the upper sill");
    descend();assert!(f(5)<0.7,"an earned safe step cannot refill the cup");
}
#[test]
fn the_cup_commits_either_resting_place_and_a_later_call_reaches_its_actual_keeper() {
    opening();descend();
    let fork=set();
    for scene in [45,46] {
        visit(45);assert_eq!(restore(fork,45),1);
        if scene==46 {visit(46);push(46,4003,62.);frames(260);assert_eq!(f(18),2.);}
        lift_cup(scene,true);assert_eq!(f(8),0.);
        lift_cup(scene,false);assert_eq!(f(8),if scene==45{1.}else{2.});
        frames(90);
        let pending=set();
        assert!(f(9)>0.&&f(9)<1.);
        truckle_reset();assert_eq!(restore(pending,scene),1);
        frames(230);visit(45);
        let (x,_)=handle(4007);hand(45,x);inspect(key(4007));
        assert_eq!(f(11),1.);assert_eq!(f(10),1.);
        assert_eq!(restore(set(),44),0);
        let mut fake=set();fake[9]=0.;
        assert_eq!(restore(fake,49),0);assert_eq!(f(11),1.);
    }
}
