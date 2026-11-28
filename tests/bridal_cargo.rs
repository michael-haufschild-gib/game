use ninth_bell::{
    drag_to, grab, load_begin_at, load_begin_width, load_commit, load_value, prop, release,
    reset, save, save_len, save_phase, step,
};

fn restore_bay(data:&[f32])->u32{
    assert_eq!(load_begin_width(11,data.len() as u32),1);
    commit(data)
}

fn commit(data:&[f32])->u32{
    for (i,field) in data.iter().enumerate(){assert_eq!(load_value(i as u32,*field),1);}
    load_commit()
}

#[test]
fn a_returning_guest_finds_the_same_chest_on_its_old_loading_sill(){
    reset(11);
    assert_eq!(restore_bay(&[0.6,0.52,0.,1.,1.,0.]),1);
    assert_eq!([prop(2,1),prop(2,2),prop(2,4)],[587.,347.,2.]);
    assert_eq!(save_len(),9);
    assert_eq!(restore_bay(&[0.26,0.,0.,0.,0.,0.]),1);
    assert_eq!([prop(2,1),prop(2,2),prop(2,4)],[327.,409.,0.]);
}

#[test]
fn a_dropped_chest_keeps_its_fall_and_lands_on_the_fixed_loading_steps(){
    reset(11);
    grab(2);drag_to(441.,252.);release();
    step(0.08);
    let memory:Vec<_>=(0..save_len()).map(|field|save(field)).collect();
    let phase=save_phase();
    let falling=prop(2,2);
    assert!(falling>252. && falling<277.);
    step(0.07);
    let next=prop(2,2);
    assert!(next>falling);
    reset(11);
    assert_eq!(load_begin_at(11,memory.len() as u32,phase),1);
    assert_eq!(commit(&memory),1);
    step(0.07);
    assert_eq!(prop(2,2),next);
    for _ in 0..35{step(1./60.);}
    assert_eq!([prop(2,1),prop(2,2)],[441.,332.]);
    let mut buried=memory;buried[7]=415.;
    assert_eq!(restore_bay(&buried),0);
    assert_eq!(prop(2,2),332.);
}

#[test]
fn rejecting_an_invalid_elapsed_fraction_keeps_the_live_fall_and_cancels_the_draft() {
    reset(11);
    grab(2);
    drag_to(441., 252.);
    release();
    step(0.08);
    let phase=save_phase();
    let falling=prop(2,2);
    for invalid in [-0.001, 1./120., f32::INFINITY, f32::NAN] {
        assert_eq!(load_begin_width(11, 6), 1);
        for (i, field) in [0.26,0.,0.,0.,0.,0.].into_iter().enumerate() {
            assert_eq!(load_value(i as u32,field),1);
        }
        assert_eq!(load_begin_at(11, 6, invalid), 0);
        assert_eq!(load_commit(), 0);
        assert_eq!((prop(2,2),save_phase()),(falling,phase));
    }
    assert_eq!(restore_bay(&[0.26,0.,0.,0.,0.,0.]),1);
    assert_eq!((prop(2,2),save_phase()),(409.,0.));
}
