//! Continuous footing across the sump shelf and the three suspended stair
//! treads. The same vertices drive both the walking body and the painted planks.
use super::{Deck, WORLD, terrain};
use crate::circles::limbo::gauge::plank;
use crate::core::props::{Point, Pose};
use crate::core::station::Station;

type Way = [Point; 10];
const fn p(x: f32, y: f32) -> Point {
    Point::new(x, y)
}

fn upper(exit: Point) -> [Point; 3] {
    [
        p(exit.x - 31., exit.y + 5.5),
        p(exit.x + 42., exit.y + 3.5),
        p(exit.x + 82., 423.),
    ]
}
fn stairs(s: &dyn Station, exit: Point) -> Option<(Way, usize)> {
    let [a, b, c] = [s.prop(2)?.at, s.prop(3)?.at, s.prop(4)?.at];
    let [u, v, foot] = upper(exit);
    Some((
        [
            p(a.x - 68., 423.),
            p(a.x - 31., a.y - 4.),
            p(a.x + 30., a.y - 4.),
            p(b.x - 31., b.y - 4.),
            p(b.x + 30., b.y - 4.),
            p(c.x - 31., c.y - 4.),
            p(c.x + 30., c.y - 4.),
            u,
            v,
            foot,
        ],
        10,
    ))
}
fn sump(s: &dyn Station, exit: Point, angle: f32) -> Option<(Way, usize)> {
    if s.meter(9) < 1. {
        return None;
    }
    let shelf = s.prop(3)?.at;
    let [u, v, last] = upper(exit);
    let tip = plank::tip(angle);
    Some((
        [
            p(shelf.x - 64., 423.),
            p(shelf.x - 36., shelf.y - 4.),
            tip,
            u,
            v,
            last,
            last,
            last,
            last,
            last,
        ],
        6,
    ))
}
fn shape(scene: u32, s: &dyn Station) -> Option<(Way, usize)> {
    let exit = s.prop(6)?;
    if exit.pose != Pose::Active {
        return None;
    }
    match scene {
        2 => stairs(s, exit.at),
        4 => sump(s, exit.at, exit.angle),
        _ => None,
    }
}
fn edge(scene: u32, left: Point, right: Point) -> Deck {
    let width = right.x - left.x;
    Deck {
        scene,
        x: scene as f32 * terrain::WIDTH + (left.x + right.x) * 0.5,
        y: (left.y + right.y) * 0.5,
        half: width * 0.5,
        slope: (right.y - left.y) / width,
        underway: false,
    }
}
pub(super) fn deck(scene: u32, s: &dyn Station) -> Option<Deck> {
    let (line, n) = shape(scene, s)?;
    Some(edge(scene, line[n - 3], line[n - 2]))
}
pub(super) fn at(scene: u32, x: f32) -> Option<Deck> {
    let local = x - scene as f32 * terrain::WIDTH;
    WORLD.with_borrow(|w| {
        let (line, n) = shape(scene, w.retained(scene as usize)?)?;
        let span = line[..n]
            .windows(2)
            .find(|ab| local >= ab[0].x && local <= ab[1].x)?;
        Some(edge(scene, span[0], span[1]))
    })
}
pub(super) fn entry(scene: u32, x: f32, y: f32) -> Option<f32> {
    let local = x - scene as f32 * terrain::WIDTH;
    WORLD.with_borrow(|world| {
        let (line, n) = shape(scene, world.retained(scene as usize)?)?;
        let span = line[..n].windows(2).find(|ab| local >= ab[0].x && local <= ab[1].x)?;
        if y <= edge(scene, span[0], span[1]).height(x) + super::super::actor::WALL_STEP {
            return None;
        }
        // From beneath a raised tread, walk back to the nearer foot of the
        // stair before ascending; walking straight ahead stays under it.
        let first = line[0].x;
        let last = line[n - 1].x;
        let access = if local - first < last - local { first - 2. } else { last + 2. };
        Some(scene as f32 * terrain::WIDTH + access)
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn walkway(scene: u32, i: u32, field: u32) -> f32 {
    if !matches!(scene, 2 | 4) {
        return 0.;
    }
    WORLD.with_borrow(|w| {
        let Some((points, n)) = w.retained(scene as usize).and_then(|s| shape(scene, s)) else {
            return 0.;
        };
        if field == 0 {
            return n as f32;
        }
        let Some(pt) = points[..n].get(i as usize) else {
            return 0.;
        };
        if field == 1 {
            pt.x
        } else if field == 2 {
            pt.y
        } else {
            0.
        }
    })
}
