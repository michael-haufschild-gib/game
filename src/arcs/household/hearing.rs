use super::benches::bench;
use super::exhibits::{Exhibit, Piece};
use super::file::{BINA, Docket, EYE, FREIGHT, HASP, JOIN, MEALS, ROUND, TICKET, VERA, VERSO};
use crate::core::props::Point;
use Piece::*;

// A slip registers only when both its punched eye and torn edge lie on the die.
// Broader fittings such as the toll columns take an entire brass counter.
fn error(at: Point, e: Exhibit) -> f32 {
    let (wide, high) = match e.kind {
        Meal | Invoice => (17., 12.),
        Eye | Fin => (11., 14.),
        _ => (21., 17.),
    };
    ((at.x - e.at.x) / wide).hypot((at.y - e.at.y) / high)
}
pub(super) fn target(scene: usize, at: Point) -> Option<Piece> {
    bench(scene)
        .iter()
        .filter(|e| !e.kind.loose())
        .map(|&e| (e.kind, error(at, e)))
        .filter(|(_, d)| *d < 1.)
        .min_by(|(_, a), (_, b)| a.total_cmp(b))
        .map(|(piece, _)| piece)
}
pub(super) fn slit(at: Point) -> u32 {
    match target(4, at) {
        Some(Eye) => 1,
        Some(Fin) => 2,
        _ => 0,
    }
}

fn expose(f: &mut Docket, passed: u32) -> u32 {
    if passed & 1 != 0 {
        f.marks |= EYE;
    }
    if f.has(EYE) && passed & 2 != 0 {
        f.marks |= TICKET;
        return 2;
    }
    if passed != 0 { 1 } else { 3 }
}
fn ticket(f: &mut Docket, hit: Option<Piece>) -> u32 {
    match hit {
        Some(Roller) => {
            f.marks ^= VERSO;
            if f.has(VERSO) { 4 } else { 5 }
        }
        Some(Wrapper) => 6,
        Some(Meal) if f.has(VERSO) => 7,
        Some(Meal) => {
            f.marks |= MEALS;
            8
        }
        Some(Passenger) => {
            f.marks |= ROUND;
            9
        }
        Some(Freight) => {
            f.marks |= FREIGHT;
            10
        }
        Some(Office) => 11,
        Some(Invoice) if !f.has(VERSO) => 12,
        Some(Invoice) => {
            f.marks |= JOIN;
            13
        }
        _ => 3,
    }
}
fn hypothesis(f: &mut Docket, hit: Option<Piece>) -> u32 {
    match hit {
        Some(Persons) => {
            f.draft = 1;
            14
        }
        Some(Hampers) => {
            f.draft = 2;
            if f.has(ROUND | FREIGHT) { 15 } else { 16 }
        }
        _ => 17,
    }
}
fn claim(f: &mut Docket, who: usize, hit: Option<Piece>) -> u32 {
    let Some(slot) = [Ashore, Below, Lost].iter().position(|&p| Some(p) == hit) else {
        return 18;
    };
    f.claims[who] = slot as u32 + 1;
    if slot != who {
        return [[0, 19, 20], [21, 0, 22]][who][slot];
    }
    if !f.supports(who) {
        return 23;
    }
    f.clipped |= 1 << who;
    if f.clipped == 3 {
        return 26;
    }
    [24, 25][who]
}
pub(super) fn release(f: &mut Docket, scene: usize, piece: Piece, at: Point, sweep: u32) -> u32 {
    let hit = target(scene, at);
    match piece {
        Fish if scene == 4 => expose(f, sweep),
        Fish => ticket(f, hit),
        Counter => hypothesis(f, hit),
        Tongue if hit == Some(GreatLatch) => 27,
        Tongue if hit == Some(DyeLatch) => {
            f.marks |= HASP;
            28
        }
        BinaStrip => claim(f, 0, hit),
        VeraStrip => claim(f, 1, hit),
        _ => 29,
    }
}
pub(super) fn sign(f: &mut Docket, kind: Piece) -> u32 {
    match kind {
        SignLanding if f.has(HASP) => {
            f.marks |= BINA;
            30
        }
        SignReceipt if f.has(JOIN) => {
            f.marks |= VERA;
            31
        }
        _ => 0,
    }
}
