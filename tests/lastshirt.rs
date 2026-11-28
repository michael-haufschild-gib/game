#[path="reliefseat/actions.rs"]
mod seat;
use ninth_bell::{inspect,prop,physics::traverse::{actor_get,actor_go,actor_reset,actor_tick}};
use ninth_bell::circles::heresy::side::last_shirt::{shirt_fold,shirt_load_begin,shirt_load_end,shirt_load_value,
    shirt_person,shirt_read as f,shirt_reset,shirt_saved,shirt_step};
const BAY:f32=37.*960.;
const WASH:f32=39.*960.;
const LIMIT:f32=57.*960.;
fn returned(route:u8){
    seat::landing();seat::fit(route);seat::press(2112);seat::wait(500);
    assert_eq!(seat::reload(seat::fields(),56),1);
    assert_eq!(ninth_bell::circles::greed::side::reliefseat::seat_get(33),1.);
    shirt_reset();actor_reset(BAY+816.,LIMIT);seat::room(37);shirt_step(1./60.,LIMIT,0);settle();
}
fn walk(x:f32){
    actor_go(x,423.,2);
    for _ in 0..2800{actor_tick(1./60.);shirt_step(1./60.,LIMIT,0);if (actor_get(0)-x).abs()<0.2{break;}}
    assert!((actor_get(0)-x).abs()<1.,"Mara must actually reach {x}");
}
fn row()->[f32;21]{std::array::from_fn(|i| shirt_saved(i))}
fn reopen(v:[f32;21],frontier:u32)->u32{
    shirt_load_begin();
    for (i,a) in v.into_iter().enumerate(){assert_eq!(shirt_load_value(i,a),1);}
    shirt_load_end(frontier)
}
fn settle(){
    for _ in 0..150{shirt_step(1./60.,LIMIT,0);}
}
fn observe_grip(climbed:&mut [bool;2]){
    for(i,seen) in climbed.iter_mut().enumerate(){
        if shirt_person(i,4)==6. && !*seen{
            let feet=shirt_person(i,1);
            assert_eq!(reopen(row(),39),1);
            assert!((shirt_person(i,1)-feet).abs()<0.02 && shirt_person(i,4)==6.);
            *seen=true;
        }
    }
}
#[test]
fn the_wet_middle_stays_with_the_same_two_bodies_across_both_scene_joins(){
    returned(2);seat::press(3500);
    walk(38.*960.+38.);
    let first=shirt_person(0,0);
    assert!(first<38.*960. && shirt_person(1,0)>first && f(20)>38.*960.);
    let resume=row();
    assert_eq!(reopen(resume,37),0);
    assert_eq!(reopen(resume,38),1);
    assert!((shirt_person(0,0)-first).abs()<0.01);
    actor_go(WASH+164.,423.,2);
    let mut climbed=[false;2];let mut caught=false;
    for _ in 0..2200{
        actor_tick(1./60.);shirt_step(1./60.,LIMIT,0);
        caught|=(0..9).any(|i|shirt_fold(i,4)>0.);
        observe_grip(&mut climbed);
        if f(1)==1.{break;}
    }
    assert_eq!(climbed,[true,true]);
    assert!(caught,"The wet hem catches the raised lip until a shoulder takes its weight");
    assert!(shirt_person(0,0)>WASH && shirt_person(1,0)>WASH && f(1)==1.);
    assert!(shirt_fold(4,3)>shirt_fold(4,1)+8.);
}
#[test]
fn the_unspent_cloth_returns_to_a_person_and_both_fates_have_a_different_winter_action(){
    for route in [1,2]{
        returned(route);seat::press(3500);walk(BAY+918.);
        let travelling=shirt_person(1,0);
        shirt_step(1./60.,LIMIT,1);assert_eq!(f(0),0.);settle();
        assert!((f(20)-shirt_person(1,0)-19.).abs()<0.2);
        assert!((shirt_person(1,0)-travelling).abs()<14.);
        walk(f(20)-13.);seat::press(3500);walk(WASH+164.);settle();
        seat::room(39);
        seat::move_to(3501,160.,408.);settle();
        assert_eq!(f(2),0.,"Loose cloth comes back to its own rail when neither person has it");
        let collar=seat::item(3501);
        assert!((f(20)-WASH-prop(collar,1)).abs()<1.);
        let target=seat::item(3501+u16::from(route));let x=prop(target,1);let y=prop(target,2);
        walk(WASH+x-15.);seat::move_to(3501,x,y);settle();
        assert_eq!((f(2),f(3)),(f32::from(route),1.));
        assert_eq!(reopen(row(),56),1);
        seat::room(56);let handle=seat::item(3503+u16::from(route));
        let other=seat::item(3506-u16::from(route));
        assert_eq!((prop(handle,6),prop(other,5)),(1.,0.));
        actor_reset(56.*960.+prop(handle,1)-15.,LIMIT);inspect(handle as i32);settle();
        assert_eq!(f(4),1.);
        inspect(handle as i32);settle();assert_eq!((f(4),prop(handle,6)),(2.,0.));
    }
}
