//! An impression on a soot roller is recoverable from the original sounding
//! setup. Reconstruct it in silence without crediting witnesses a second time.
use super::{LOFT, SCORE, ports::index, score::Score, trace::Trial};

#[unsafe(no_mangle)]
pub extern "C" fn resonance_card(site: u32, field: u32) -> f32 {
    index(site as usize).map_or(0., |i| LOFT.with_borrow(|b| b.traces[i].card(field)))
}

fn valid_source(site: u32, tone: u8, issued: Score) -> bool {
    match site {
        7 => tone == 0,
        10 | 12 => tone == 1 || tone == 2,
        36 => tone == 1,
        54 | 63 => match issued.choice {
            1 => tone == 0,
            2 => tone == 2,
            _ => false,
        },
        _ => false,
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn resonance_reprint(
    site: u32,
    key: u32,
    bits: u32,
    length: f32,
    frontier: u32,
) -> u32 {
    let Some(room) = index(site as usize) else {
        return 0;
    };
    let Some(issued) = Score::read(bits, length, frontier) else {
        return 0;
    };
    if !(1..=3).contains(&key) || site > frontier {
        return 0;
    }
    let tone = (key - 1) as u8;
    if !valid_source(site, tone, issued) || issued.marks & !SCORE.get().marks != 0 {
        return 0;
    }
    if site == 63 && (!SCORE.get().played || issued.choice != SCORE.get().choice) {
        return 0;
    }
    let count = if site >= 54 && issued.choice == 1 {
        3
    } else {
        1
    };
    let mut trial = Trial::default();
    trial.play(site as usize, issued, tone, count);
    trial.tick(4., |_| {});
    LOFT.with_borrow_mut(|b| b.traces[room] = trial);
    1
}
