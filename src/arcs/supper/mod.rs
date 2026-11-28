//! One supper belongs to the whole shift, including the kitchen and the later lock.
mod fixtures;
mod kneading;
mod lading;
mod service;
mod shift;
mod station;

use fixtures::{Part, at};
use kneading::Board;
use lading::{Vessel, ground, location};
use shift::{Shift, WIDTH};
pub(crate) use station::attach;
use std::cell::{Cell, RefCell};

thread_local! {
    static MEAL:Cell<Shift>=const{Cell::new(Shift::new())};
    static LAST:Cell<u8>=const{Cell::new(0)};
    static PREVIEW:Cell<Option<Preview>>=const{Cell::new(None)};
    static DRAFT:RefCell<Option<[Option<f32>;WIDTH]>>=const{RefCell::new(None)};
}
#[derive(Clone, Copy)]
enum Preview {
    At(Part, crate::core::props::Point),
    Roll(Board),
}
impl Preview {
    fn movement(part: Part, at: crate::core::props::Point) -> Self {
        if part != Part::Roller {
            return Self::At(part, at);
        }
        let board = match PREVIEW.get() {
            Some(Self::Roll(board)) => board,
            _ => MEAL.get().board,
        };
        Self::Roll(board.pass(at.x))
    }
    fn apply(self, shift: &mut Shift) -> u8 {
        match self {
            Self::At(p, a) => service::update(shift, p, a),
            Self::Roll(board) => shift.roll(board),
        }
    }
}
fn posed() -> Shift {
    let mut s = MEAL.get();
    if let Some(work) = PREVIEW.get() {
        work.apply(&mut s);
    }
    s
}

#[unsafe(no_mangle)]
pub extern "C" fn supper_reset() {
    MEAL.set(Shift::new());
    LAST.set(0);
    PREVIEW.set(None);
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn supper_read(field: u32) -> f32 {
    let s = posed();
    match field {
        0..=19 => MEAL.get().records()[field as usize],
        20..=39 => s.records()[(field - 20) as usize],
        40 => LAST.get().into(),
        41 if s.tasted == 3 => s.load.fill(Vessel::Copper),
        42 if s.tasted == 3 => s.load.fill(Vessel::Jar),
        43 => s.load.mass_center(),
        44 => s.load.issue(s.load.travel + 0.01).into(),
        45 => s.board.width(),
        _ => 0.,
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn supper_joint(scene: u32, person: u32, field: u32) -> f32 {
    let s = posed();
    let sign = if person == 0 { -1. } else { 1. };
    let (x, hand) = match scene {
        17 => {
            if person == 0 {
                (66., fixtures::point(Part::Ada, s))
            } else {
                (253., fixtures::point(Part::Carter, s))
            }
        }
        21 | 32 => {
            let center = if scene == 21 {
                location(s.load.travel)
            } else {
                fixtures::flood_x(s.rescue)
            };
            (
                center + 34. * sign,
                s.load.hands(scene, center)[usize::from(person != 0)],
            )
        }
        _ => (0., at(0., 0.)),
    };
    match field {
        0 => x,
        1 => ground(scene, x),
        2 => hand.x,
        3 => hand.y,
        _ => 0.,
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn supper_load_begin() {
    DRAFT.replace(Some([None; WIDTH]));
}
#[unsafe(no_mangle)]
pub extern "C" fn supper_load_value(field: usize, value: f32) -> u32 {
    DRAFT.with_borrow_mut(|draft| {
        let v = draft.as_mut().and_then(|arr| arr.get_mut(field));
        if let Some(v) = v
            && v.is_none()
            && value.is_finite()
        {
            *v = Some(value);
            return 1;
        }
        *draft = None;
        0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn supper_load_end(frontier: u32) -> u32 {
    let Some(mut fields) = DRAFT.take() else {
        return 0;
    };
    if fields[17..].iter().all(Option::is_none) {
        let board = Board::inherited(fields[1].unwrap_or_default());
        fields[17..].copy_from_slice(&[Some(board.pin), Some(board.left), Some(board.right)]);
    }
    if fields.contains(&None) {
        return 0;
    }
    let Some(s) = Shift::restore(fields.map(Option::unwrap_or_default), frontier) else {
        return 0;
    };
    MEAL.set(s);
    PREVIEW.set(None);
    LAST.set(0);
    1
}
