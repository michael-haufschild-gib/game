use ninth_bell::circles::heresy::side::peepshow::{
    peep_get as read, peep_reset, peep_restore, peep_saved, peep_step,
};
use ninth_bell::physics::traverse::{
    actor_get, actor_go, actor_reset, actor_tick, guide_get, guide_reset, guide_step,
};
use ninth_bell::{count, drag_to, grab, prop, release, visit};
const ORIGIN: f32 = 40. * 960.;
const LIMIT: f32 = ORIGIN + 960.;
fn open() {
    peep_reset();
    visit(40);
    actor_reset(ORIGIN + 780., LIMIT);
    guide_reset(ORIGIN + 774., LIMIT);
}
fn set(kind: f32, x: f32, y: f32) -> Result<(), String> {
    let id = (0..count())
        .find(|&i| prop(i, 0) == kind)
        .ok_or_else(|| format!("Missing physical prompt-box fitting {kind}"))?;
    grab(id as i32);
    drag_to(x, y);
    release();
    Ok(())
}
fn occupy(mara: f32, guide: f32, frames: u16) {
    actor_go(ORIGIN + mara, 423., 0);
    for _ in 0..frames {
        actor_tick(1. / 60.);
        guide_step(1. / 60., ORIGIN + guide, 423., LIMIT);
        peep_step(1. / 60.);
    }
}
#[test]
fn from_the_mark_the_passengers_show_while_a_post_hides_the_hands_and_an_empty_rest_cannot_testify()
-> Result<(), String> {
    open();
    set(2000., 888., 391.)?;
    occupy(866., 774., 240);
    assert_eq!(read(11), 2.);
    assert_eq!(
        read(2),
        0.,
        "a view without the original comparison cannot prove the account"
    );
    set(2000., 860., 391.)?;
    occupy(838., 774., 180);
    assert_eq!([read(2), read(11)], [1., 0.]);
    let first = read(12);
    set(2000., 888., 391.)?;
    occupy(866., 774., 180);
    assert_eq!([read(2), read(11)], [2., 2.]);
    assert!(read(12) > first + 20. && read(9) > 77. && read(10) > 77.);
    assert!(
        actor_get(1) > 424.,
        "the far shoe actually tips a load-bearing board"
    );
    assert_eq!(read(6), 0., "felt between glass and rim absorbs her stroke");
    Ok(())
}
#[test]
fn silvio_rings_the_glass_with_his_own_weight_after_mara_leaves_and_a_finished_return_can_be_muffled()
-> Result<(), String> {
    open();
    assert_eq!(peep_restore(866., 0., 2., 0., 40), 1);
    set(2001., 932., 373.)?;
    occupy(919., 838., 240);
    assert_eq!(read(3), 2.);
    let before_guide = read(6);
    assert!(
        before_guide >= 1.,
        "Mara's own crossing sounds the newly unwrapped glass"
    );
    occupy(919., 866., 180);
    assert!((guide_get(0) - ORIGIN - 866.).abs() < 2.);
    assert_eq!(read(3), 4.);
    assert!(
        read(6) > before_guide,
        "the second strike must come from Silvio"
    );
    set(2001., 808., 388.)?;
    let record = [0, 1, 2, 3].map(|field| peep_saved(field));
    peep_reset();
    assert_eq!(
        peep_restore(record[0], record[1], record[2], record[3], 41),
        1
    );
    assert_eq!([read(1), read(3)], [0., 4.]);
    assert_eq!(peep_restore(866., 0., 0., 4., 41), 0);
    assert_eq!(
        read(3),
        4.,
        "a damaged record cannot remove the witnessed step"
    );
    Ok(())
}
