//! Working speaking tubes in the chorus loft, the listening archive and street.
mod bore;
mod events;
mod fixtures;
mod impression;
pub use impression::{resonance_card, resonance_reprint};
mod ports;
mod score;
mod settings;
mod station;
mod trace;
pub use events::{resonance_event, resonance_sequence};
use ports::index;
use score::Score;
pub(crate) use station::attach;
use std::cell::{Cell, RefCell};
use trace::Trial;

#[derive(Default)]
struct BenchTraces {
    traces: [Trial; 6],
    sequence: u32,
    report: [u32; 2],
}
thread_local! {
    static SCORE:Cell<Score>=Cell::new(Score::default());
    static LOFT:RefCell<BenchTraces>=RefCell::default();
    static RESPONSE:Cell<u8>=const {Cell::new(0)};
}
fn perform(site: usize, tone: u8, count: u8) {
    if let Some(i) = index(site) {
        LOFT.with_borrow_mut(|b| b.traces[i].play(site, SCORE.get(), tone, count));
    }
}
fn advance(site: usize, dt: f32) {
    let Some(i) = index(site) else { return };
    LOFT.with_borrow_mut(|b| {
        let trial = &mut b.traces[i];
        if !trial.tick(dt, |a| events::send(site, a)) {
            return;
        }
        let mut s = SCORE.get();
        let code = trial.judge(site, &mut s);
        SCORE.set(s);
        b.sequence = b.sequence.wrapping_add(1);
        b.report = [site as u32, u32::from(code)];
    });
}
#[unsafe(no_mangle)]
pub extern "C" fn resonance_score(field: u32) -> f32 {
    let s = SCORE.get();
    match field {
        0 => s.packed() as f32,
        1 => s.length,
        2 => RESPONSE.get().into(),
        _ => 0.,
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn resonance_restore(bits: u32, length: f32, frontier: u32) -> u32 {
    let Some(s) = Score::read(bits, length, frontier) else {
        return 0;
    };
    SCORE.set(s);
    LOFT.replace(BenchTraces::default());
    RESPONSE.set(0);
    1
}
#[unsafe(no_mangle)]
pub extern "C" fn resonance_rake(site: u32, port: u32, field: u32) -> f32 {
    index(site as usize).map_or(0., |i| LOFT.with_borrow(|b| b.traces[i].get(port, field)))
}
#[unsafe(no_mangle)]
pub extern "C" fn resonance_stroke(site: u32, port: u32, mark: u32, field: u32) -> f32 {
    index(site as usize).map_or(0., |i| {
        LOFT.with_borrow(|b| b.traces[i].stroke(port, mark, field))
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn resonance_report(field: u32) -> u32 {
    LOFT.with_borrow(|b| match field {
        0 => b.sequence,
        1 => b.report[0],
        2 => b.report[1],
        _ => 0,
    })
}
