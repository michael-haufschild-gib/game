use super::benches::bench;
use super::file::{BINA, Docket, HASP, JOIN, TICKET, VERA};
use crate::core::props::{Handle, Point, Prop};
use crate::physics::traverse::actor_get;

#[derive(Clone, Copy, PartialEq)]
#[repr(u16)]
pub(super) enum Piece {
    Fish = 900,
    Eye,
    Fin,
    Meal,
    Wrapper,
    Roller,
    Passenger,
    Freight,
    Counter,
    Persons,
    Hampers,
    Tongue,
    GreatLatch,
    DyeLatch,
    SignLanding,
    Invoice,
    Office,
    SignReceipt,
    BinaStrip,
    VeraStrip,
    Ashore,
    Below,
    Lost,
}
use Piece::*;
#[derive(Clone, Copy)]
pub(super) struct Exhibit {
    pub kind: Piece,
    pub at: Point,
}
pub(super) const fn at(kind: Piece, x: f32, y: f32) -> Exhibit {
    Exhibit {
        kind,
        at: Point::new(x, y),
    }
}

impl Piece {
    pub(super) fn loose(self) -> bool {
        matches!(self, Fish | Counter | Tongue | BinaStrip | VeraStrip)
    }
    fn open(self, file: Docket) -> bool {
        match self {
            Counter => file.has(TICKET) && file.clipped & 2 == 0,
            SignLanding => file.has(HASP) && !file.has(BINA),
            SignReceipt => file.has(JOIN) && !file.has(VERA),
            BinaStrip => file.has(BINA) && file.clipped & 1 == 0,
            VeraStrip => file.has(VERA) && file.clipped & 2 == 0,
            _ => self.loose(),
        }
    }
}

fn dock(exhibits: &[Exhibit], kind: Piece) -> Option<Point> {
    exhibits.iter().find(|e| e.kind == kind).map(|e| e.at)
}
fn filed(exhibits: &[Exhibit], file: Docket, id: usize) -> Option<Point> {
    if file.clipped & (1 << id) == 0 {
        return None;
    }
    let mut p = dock(exhibits, [Ashore, Below][id])?;
    p.y += 10.;
    Some(p)
}
fn position(scene: usize, e: Exhibit, f: Docket) -> Option<Point> {
    let exhibits = bench(scene);
    match e.kind {
        Fish if scene == 4 => (!f.has(TICKET)).then_some(e.at),
        Fish => {
            let x = actor_get(0) - scene as f32 * 960.;
            (f.has(TICKET) && (0.0..960.).contains(&x))
                .then(|| Point::new(x - 9. * actor_get(5), actor_get(1) - 38.))
        }
        Counter if f.draft != 0 => dock(exhibits, [Persons, Hampers][f.draft as usize - 1]),
        BinaStrip => Some(filed(exhibits, f, 0).unwrap_or(e.at)),
        VeraStrip => Some(filed(exhibits, f, 1).unwrap_or(e.at)),
        _ => Some(e.at),
    }
}
pub(super) fn item(scene: usize, e: Exhibit, file: Docket) -> Prop {
    let point = position(scene, e, file);
    let visible = point.is_some()
        && match e.kind {
            BinaStrip => file.has(BINA),
            VeraStrip => file.has(VERA),
            Counter => file.has(TICKET),
            _ => true,
        };
    let done = match e.kind {
        SignLanding => file.has(BINA),
        SignReceipt => file.has(VERA),
        BinaStrip => file.clipped & 1 != 0,
        VeraStrip => file.clipped & 2 != 0,
        _ => false,
    };
    let mut prop = Prop::material(
        e.kind as u16,
        point.unwrap_or(e.at),
        done,
        visible && e.kind.open(file),
    );
    prop.visible = visible;
    prop.handle = Some(if e.kind.loose() {
        Handle::Loose
    } else {
        Handle::Touch
    });
    prop
}
