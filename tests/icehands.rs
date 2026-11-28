use ninth_bell::circles::treachery::side::icehands::{icehands_load_begin,icehands_load_end,icehands_load_value,
    icehands_read as f,icehands_reset,icehands_save,icehands_step};
use ninth_bell::physics::traverse::{actor_get,actor_go,actor_reset,actor_restore,actor_tick};
use ninth_bell::{cancel,count,drag_to,grab,inspect,meter,prop,release,reset,visit};
const SEAM:f32=59.*960.;
fn key(k:u16)->u32{
    (0..count()).find(|&i|prop(i,0)==f32::from(k)).unwrap_or_else(||panic!("no fitting {k}"))
}
fn run(n:u16){for _ in 0..n{icehands_step(1./60.);actor_tick(1./60.);}}
fn go(x:f32){
    actor_go(SEAM+x,471.,0);
    for _ in 0..2400{run(1);if (actor_get(0)-SEAM-x).abs()<0.14{break;}}
    assert!((actor_get(0)-SEAM-x).abs()<0.3,"stopped at {}",actor_get(0)-SEAM);
    run(45);
}
fn before(){
    reset(58);icehands_reset();actor_reset(SEAM-151.,SEAM+1910.);
    assert_eq!(actor_get(4),0.);
    inspect(key(4100) as i32);assert_eq!(f(0),1.);
}
fn align(q:f32,undo:bool){
    let k=key(4102);go(prop(k,1)-960.-22.);grab(k as i32);
    assert_eq!(prop(k,4),1.);
    let x=-96.+35.*q;
    go(x-22.);drag_to(960.+x,406.);
    if undo{cancel();}else{release();}
    run(90);
}
fn open_pin(){
    let k=key(4103);go(-39.);grab(k as i32);assert_eq!(prop(k,4),1.);
    go(-57.);drag_to(925.,prop(k,2));release();run(3);
}
fn save()->[f32;16]{std::array::from_fn(|i|icehands_save(i))}
fn load(row:[f32;16],frontier:u32)->u32{
    icehands_load_begin();
    for (i,v) in row.into_iter().enumerate(){assert_eq!(icehands_load_value(i,v),1);}
    icehands_load_end(frontier)
}

fn settled_heel(x:f32)->(f32,f32,f32){
    go(x);
    run(120);
    let foot=actor_get(0)-SEAM;
    let (west,east)=(f(2),f(3));
    let y=452.+west+(east-west)*(foot+72.)/128.;
    assert_eq!(actor_get(4),8.,"The heel must still be on the lower crawling tread");
    assert!((actor_get(1)-y).abs()<0.08,"sole {}, ice {y}, at {foot}",actor_get(1));
    (foot,west,east)
}
#[test]
fn the_upper_road_cannot_pinch_a_remote_sleeve_and_the_lower_leaf_answers_each_heel(){
    icehands_reset();reset(58);actor_reset(SEAM-151.,SEAM+1910.);go(-38.);
    let high=actor_get(1);grab(key(4103) as i32);
    assert_eq!(prop(key(4103),4),0.);assert!(high<423.);
    let unloaded=f(2)+f(3);
    before();
    let (x0,w0,e0)=settled_heel(-40.);
    assert!(actor_get(1)>465.);
    let (x1,w1,e1)=settled_heel(44.);
    // Moving a 12-unit load along the 128-unit leaf transfers equal and opposite
    // load. Bending between its two ends attenuates the depth change by 45/65.
    let change=12.*(x1-x0)/128.*45./65.;
    assert!((e1-e0-change).abs()<0.08 && (w0-w1-change).abs()<0.08,
        "predicted {change}; east gained {}, west lost {}",e1-e0,w0-w1);
    for sum in [w0+e0,w1+e1]{
        assert!((sum-unloaded-12.).abs()<0.08,"heel displaced {} load units",sum-unloaded);
    }
    go(119.);assert_eq!(actor_get(1),423.);
    go(151.);assert_eq!(actor_get(1),371.);assert_eq!(f(0),0.);
}
// Trimming under load frees the cuff, and a reload while it travels holds.
fn free_the_cuff_under_load(){
    before();open_pin();
    assert_eq!(f(7),0.);assert_eq!(f(6),-1.);
    align(0.4,true);assert!((f(1)-0.1).abs()<0.001);
    align(0.4,false);open_pin();assert_eq!(f(7),1.);assert_eq!(meter(3),0.);
    run(150);let travelling=save();assert!(travelling[9]>0. && travelling[9]<200.);
    icehands_reset();assert_eq!(load(travelling,59),1);assert_eq!(save(),travelling);
}
#[test]
fn trimming_under_load_frees_the_whole_cuff_and_both_real_hands_meet_again(){
    free_the_cuff_under_load();
    run(1400);assert!(f(18)>960. && f(20)>f(18)+35.);
    visit(60);go(f(24)-21.);inspect(key(4106) as i32);
    assert_eq!(f(16),6.);assert!(f(11)<0.);assert_eq!(f(10),0.);
    run(80);go(f(22)-21.);inspect(key(4105) as i32);run(28);
    assert!((f(22)-f(24)).hypot(f(23)-f(25))<0.1);
    run(57);
    assert_eq!(f(10),1.);assert_eq!(f(15),2.);
}
// The other woman draws her thread and the walnut sets out from the bench;
// returns the record saved while it travels back.
fn walnut_on_its_way()->[f32;16]{
    before();align(1.,false);visit(59);go(89.);
    let k=key(4104);grab(k as i32);assert_eq!(prop(k,4),1.);
    go(f(24)+22.);drag_to(f(24),f(25));release();
    assert_eq!(f(7),2.);run(1100);assert!(f(18)>960. && f(20)<55.);
    visit(60);go(f(22)-21.);inspect(key(4105) as i32);
    assert_eq!(f(12),1.);run(240);
    save()
}
// A travelling record loads only at its own frontier, and never forged.
fn refuses_misplaced_or_forged(travelling:[f32;16]){
    assert_eq!(load(travelling,59),0);assert_eq!(save(),travelling);
    let mut forged=travelling;forged[10]=1.;
    assert_eq!(load(forged,60),0);assert_eq!(save(),travelling);
}
#[test]
fn the_other_woman_draws_her_thread_then_receives_one_returning_walnut(){
    let travelling=walnut_on_its_way();assert!(travelling[13]>42. && travelling[13]<1000.);
    refuses_misplaced_or_forged(travelling);
    icehands_reset();assert_eq!(load(travelling,60),1);run(1400);
    assert_eq!([f(12),f(13),f(10)],[2.,42.,1.]);
    assert_eq!(f(24),42.);assert!((f(25)+1.4-f(26)).abs()<0.01);
    assert_eq!(f(20),33.);assert_eq!(meter(3),0.);
}

// The journey saves Mara's feet from her own step, before the leaf takes its
// own; a save written while the leaf sinks under her holds feet a little above
// it. Reloading keeps her on the lower tread, as walking on would.
#[test]
fn a_save_written_while_the_leaf_sinks_reloads_the_heel_on_the_lower_tread(){
    before();
    let (foot,_,_)=settled_heel(-40.);
    let sole=actor_get(1);
    actor_restore(SEAM+foot,sole-2.5,SEAM+1910.);
    assert_eq!(actor_get(4),8.,"The reloaded heel fell off the lower tread");
    assert!((actor_get(1)-sole).abs()<0.01,"sole {}, ice {sole}",actor_get(1));
}
