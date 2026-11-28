//! The frozen sleeve rests across a buoyant leaf below two existing treads.
mod fittings;
mod floe;
mod passage;
mod people;
mod record;
pub(crate) use fittings::attach;
pub(crate) use passage::{stoop,tread};
use crate::core::props::Point;
use people::{Work,feet};
use std::cell::{Cell,RefCell};
#[derive(Clone,Copy)]
struct Hold{kind:u16,at:Point,trim:f32}
thread_local!{
    static WORK:Cell<Work>=const{Cell::new(Work::NEW)};
    static HAND:Cell<Option<Hold>>=const{Cell::new(None)};
    static DRAFT:RefCell<Option<[Option<f32>;record::N]>>=const{RefCell::new(None)};
}
#[unsafe(no_mangle)]
pub extern "C" fn icehands_reset(){WORK.set(Work::NEW);HAND.take();DRAFT.take();}
#[unsafe(no_mangle)]
pub extern "C" fn icehands_step(dt:f32){
    if !(0. ..=0.2).contains(&dt) || dt==0.{return;}
    let mut s=WORK.get();let at=feet();
    let ground=matches!(crate::physics::traverse::actor_get(4) as u8,0..=2|8);
    let frames=(dt*120.).ceil() as u8;
    for _ in 0..frames{s.step(dt/f32::from(frames),at,ground);}
    WORK.set(s);
}
#[unsafe(no_mangle)]
pub extern "C" fn icehands_read(i:usize)->f32{
    let s=WORK.get();
    match i{
        16=>s.event.into(),17=>s.revision as f32,18=>s.person(false).x,19=>s.person(false).y,
        20=>s.person(true).x,21=>s.person(true).y,22=>s.palm(false).x,23=>s.palm(false).y,
        24=>s.palm(true).x,25=>s.palm(true).y,26=>people::gutter(s.nut),
        _=>record::fields(s).get(i).copied().unwrap_or_default(),
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn icehands_save(i:usize)->f32{
    let mut s=WORK.get();
    if let Some(h)=HAND.get() && h.kind==4102{s.trim=h.trim;}
    record::fields(s).get(i).copied().unwrap_or_default()
}
#[unsafe(no_mangle)]
pub extern "C" fn icehands_load_begin(){DRAFT.replace(Some([None;record::N]));}
#[unsafe(no_mangle)]
pub extern "C" fn icehands_load_value(i:usize,v:f32)->u32{
    DRAFT.with_borrow_mut(|draft|{
        if let Some(slot)=draft.as_mut().and_then(|row|row.get_mut(i)) && v.is_finite() && slot.is_none(){
            *slot=Some(v);return 1;
        }
        *draft=None;0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn icehands_load_end(frontier:u32)->u32{
    let Some(row)=DRAFT.take() else{return 0};
    if row.contains(&None){return 0;}
    let Some(s)=record::read(row.map(Option::unwrap_or_default),frontier) else{return 0};
    HAND.take();WORK.set(s);1
}
