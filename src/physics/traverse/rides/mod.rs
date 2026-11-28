//! Moving one-way floors. Hull, cage and carriage positions come directly
//! from their retained machines, even when another room is selected.
pub(crate) mod bridge;
mod contact;
mod gangway;
mod landing;
pub use landing::walkway;
pub(in crate::physics::traverse) mod loads;
use super::terrain::{self, Kind, Span};
use crate::core::station::Station;
use crate::core::world::WORLD;
use loads::Passenger;

#[derive(Clone, Copy)]
pub(crate) struct Deck {
    pub(super) scene: u32,
    pub(super) x: f32,
    pub(super) y: f32,
    half: f32,
    slope: f32,
    underway: bool,
}
impl Deck {
    pub(super) fn contains(self, x: f32) -> bool {
        (self.x - x).abs() <= self.half
    }
    pub(super) fn height(self, x: f32) -> f32 {
        self.y + self.slope * (x - self.x).clamp(-self.half, self.half)
    }
    pub(super) fn edge(self, dir: f32) -> f32 {
        self.x + dir * self.half
    }
    fn carry_x(self, from:Self, x:f32)->f32{
        if self.half==from.half{return x+(self.x-from.x);}
        let position=(x-from.x)/from.half;
        self.x+position*self.half
    }
    fn as_span(self) -> Span {
        Span {
            kind: Kind::Ledge,
            left: self.edge(-1.),
            right: self.edge(1.),
            y0: self.height(self.edge(-1.)),
            y1: self.height(self.edge(1.)),
            water: 0.,
        }
    }
}
fn measured(scene: u32, s: &dyn Station) -> Option<Deck> {
    if matches!(scene,2|4) {return landing::deck(scene,s);}
    let (id, lateral, vertical, half, slope, underway) = match scene {
        11 => (4, 0., -5., 38., 0., false),
        28 => (3, 0., -7., 38., s.prop(3)?.angle, s.meter(9).abs() > 0.002),
        24 => (4, 24., 16., 42., 0., false),
        47 => (3, 0., 17., 38., 0., false),
        _ => return None,
    };
    let p = s.prop(id)?.at;
    Some(Deck {
        scene,
        x: scene as f32 * terrain::WIDTH + p.x + lateral,
        y: p.y + vertical,
        half,
        slope,
        underway,
    })
}
pub(super) fn room(scene: u32) -> Option<Deck> {
    // The outside stool and clerk stand on the timber quay over the inlet.
    // Its west end stops short of the old bank. Swimmers can pass beneath.
    if scene == 55 {
        return Some(Deck { scene, x: 55. * terrain::WIDTH + 131., y: 423.,
            half: 35., slope: 0., underway: false });
    }
    if matches!(scene, 30 | 31) {
        let [x, y, half, slope, moving] = crate::circles::wrath::side::hearing::deck()?;
        return Some(Deck { scene: 30, x, y, half, slope, underway: moving > 0. });
    }
    if !matches!(scene, 2 | 4 | 11 | 24 | 28 | 47) {
        return None;
    }
    WORLD.with_borrow(|w| measured(scene, w.retained(scene as usize)?))
}
pub(super) fn near(x: f32) -> Option<Deck> {
    let scene = (x / terrain::WIDTH).floor() as u32;
    if matches!(scene,2|4) {
        landing::at(scene,x)
    } else if scene==13 {
        gangway::chair()
    } else if matches!(scene,10|11){
        gangway::at(x).or_else(|| room(scene))
    } else if scene == 27 {
        bridge::at(x)
    } else {
        room(scene)
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn actor_board(scene: u32, x: f32) -> u32 {
    let Some(deck) = room(scene) else {
        return 0;
    };
    if !x.is_finite() || !deck.contains(x) {
        return 0;
    }
    super::BODY.with_borrow_mut(|a| {
        if x > a.limit {
            return 0;
        }
        a.boarding = Some((deck.scene, x - deck.x));
        a.target = x;
        a.target_y = deck.height(x);
        a.pace = 0;
        1
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn ride(scene: u32, field: u32) -> f32 {
    let Some(d) = room(scene) else {
        return 0.;
    };
    match field {
        0 => match scene {
            2 | 4 => 4.,
            11 => 7.,
            28 => 1.,
            30 | 31 => 5.,
            55 => 6.,
            24 => 2.,
            _ => 3.,
        },
        1 => d.edge(-1.),
        2 => d.edge(1.),
        3 => d.height(d.edge(-1.)),
        4 => d.height(d.edge(1.)),
        5 => f32::from(d.underway),
        _ => 0.,
    }
}
