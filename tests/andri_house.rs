use ninth_bell::{
    cancel, count, drag_to, family_record, family_restore, family_result, grab, inspect, meter,
    prop, release, reset, save, save_len, visit,
};

fn find(material: u32) -> u32 {
    (0..count())
        .find(|&id| prop(id, 0) == material as f32)
        .unwrap_or(count())
}
fn paper(id: u32) {
    grab(id as i32);
    assert_eq!(prop(id, 4), 1.);
}
fn to(piece: u32) {
    let id = find(piece);
    drag_to(prop(id, 1), prop(id, 2));
}
/// The props a player can see (field 5) or work (field 6).
fn offered(field: u32) -> Vec<u32> {
    (0..count()).filter(|&id| prop(id, field) == 1.).collect()
}
fn committed() -> Vec<f32> {
    (0..save_len()).map(save_field).collect()
}
fn save_field(i: u32) -> f32 {
    save(i)
}

#[test]
fn reading_rolled_back_at_the_lens_cannot_write_a_finding_or_displace_the_sluice() {
    reset(4);
    assert_eq!(family_restore(0, 4), 1);
    let machinery = committed();
    let ticket = find(900);
    paper(ticket);
    to(901);
    to(902);
    inspect(0);
    assert_eq!(family_record(), 0);
    cancel();
    assert_eq!(prop(ticket, 5), 1.);
    assert_eq!(family_record(), 0);
    paper(ticket);
    to(901);
    to(902);
    release();
    assert_eq!(family_result(), 2);
    assert_eq!(prop(ticket, 5), 0.);
    assert_eq!(committed(), machinery);
    assert_eq!(meter(3), 0.);
}

#[test]
fn the_empty_square_gains_only_the_landing_strip_when_bina_has_given_her_own_statement() {
    reset(63);
    assert_eq!(family_restore(0, 63), 1);
    // Later side stages keep their own square fittings out of sight until
    // their stories finish there. Before Bina speaks nothing is offered.
    assert_eq!([offered(5), offered(6)], [[], []]);
    let landing = 32 | 64;
    assert_eq!(family_restore(landing, 28), 0);
    assert_eq!(family_restore(landing, 29), 1);
    assert_eq!(offered(6), [find(918)]);
    assert_eq!(prop(find(918), 6), 1.);
    assert_eq!(prop(find(919), 5), 0.);
}

#[test]
fn a_damaged_hearing_cannot_change_a_signed_landing_or_place_it_on_a_roll_not_yet_printed() {
    reset(63);
    let landing = 32 | 64;
    assert_eq!(family_restore(landing, 29), 1);
    let filed = landing | (1 << 12) | (1 << 16);
    assert_eq!(family_restore(filed, 62), 0);
    assert_eq!(family_restore(filed ^ (3 << 12), 63), 0);
    assert_eq!(family_record(), landing);
    assert_eq!(family_restore(filed, 63), 1);
    assert_eq!(prop(find(918), 6), 0.);
    assert_eq!(visit(29), 1);
    assert_eq!(prop(find(914), 4), 2.);
}
