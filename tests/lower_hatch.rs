//! The lower-hatch boy can leave the rain with an empty pot. His later
//! porringer can carry only the food that actually landed in the service.
use ninth_bell::{
    drag_to, grab, inspect, load_begin_width, load_commit, load_value, meter, prop, release,
    reset, save, save_len, step,
};
use ninth_bell::circles::gluttony::side::hungry::{hungry_read,hungry_reset};

fn frames(n:u16) { for _ in 0..n {step(1./60.);} }
fn move_to(id:i32,x:f32,y:f32) {grab(id);drag_to(x,y);release();}
fn restore(scene:u32,values:&[f32])->u32 {
    assert_eq!(load_begin_width(scene,values.len() as u32),1);
    for (i,&v) in values.iter().enumerate(){assert_eq!(load_value(i as u32,v),1);}
    load_commit()
}
fn capture()->Vec<f32> {(0..save_len()).map(|i|save(i)).collect()}
#[test]
fn roof_water_floats_evidence_while_the_boy_leaves_with_a_dry_bowl() {
    hungry_reset(); reset(14);
    move_to(0,516.,256.);move_to(1,452.,304.);
    frames(140);
    assert_eq!(meter(0),0.);assert_eq!(meter(8),0.);
    move_to(2,meter(4),403.);frames(160);
    assert!(meter(1)>0.66);assert_eq!(meter(8),0.);
    inspect(3);frames(88);
    let mid=capture();
    assert!(meter(8)>0.25&&meter(8)<0.5);
    reset(14);assert_eq!(restore(14,&mid),1);assert_eq!(meter(8),mid[5]);
    frames(250);
    assert_eq!(meter(8),1.);
    assert_eq!(hungry_read(10),0.,"Roof water cannot supply the rolls or the ladle");
    assert_eq!(restore(14,&mid[..5]),1);
    assert_eq!(meter(8),1.,"An inspected five-field record shows the settled empty window");
    let mut forged=mid;forged[4]=0.;
    assert_eq!(restore(14,&forged),0);
    assert_eq!(meter(3),1.);
}
fn set_ladle() {
    hungry_reset();reset(16);
    move_to(0,prop(5,1),prop(5,2));move_to(1,428.,225.);frames(240);
    assert!(meter(1)>0.9);assert_eq!(meter(0),0.);
    assert_eq!((prop(4,1),prop(4,2)),(698.,319.));
    inspect(4);assert_eq!(meter(5),0.);
    move_to(2,prop(8,1),prop(8,2));frames(600);
    assert!(meter(0)>=0.8);assert_eq!(meter(5),0.);
}
#[test]
fn the_same_measured_serving_travels_in_his_hands_and_can_reopen_between_the_two_berths() {
    set_ladle();
    let total=hungry_read(11);let pantry=std::array::from_fn::<_,8,_>(|i| hungry_read(i+7));
    inspect(4);frames(161);
    assert!(prop(4,1)>711.&&prop(4,1)<773.);
    assert!(prop(4,2)<318.);
    let pos=(prop(4,1),prop(4,2));let mid=capture();
    reset(16);assert_eq!(restore(16,&mid),1);
    assert_eq!((prop(4,1),prop(4,2)),pos);
    frames(220);
    assert_eq!((prop(4,1),prop(4,2)),(773.,319.));
    assert_eq!(32.*meter(0),total);
    assert_eq!(std::array::from_fn::<_,8,_>(|i| hungry_read(i+7)),pantry);
    assert_eq!(restore(16,&mid[..9]),1);
    assert_eq!((prop(4,1),prop(4,2)),(773.,319.));
    let mut dry=mid;dry[8]=0.;
    assert_eq!(restore(16,&dry),0,"An unserved record cannot lift the insert off its support");
}
