use super::lading::{ground, location};
use super::shift::Shift;
use crate::core::props::{Handle, Point, Prop};
use Part::*;

#[derive(Clone, Copy, PartialEq)]
#[repr(u16)]
pub(super) enum Part {
    Milk = 1200,
    Linen,
    Roller,
    Fire,
    Skimmer,
    Pot,
    Ada,
    Carter,
    Lip,
    Lid,
    Copper,
    Jar,
    Beam,
    Axle,
    Slings,
    Eye,
    Shaft,
    Serving,
    FloodShaft,
    Strap,
    Shelter,
    Batch,
    BootLoop,
    Queue,
}
pub(super) const fn pieces(site: usize) -> &'static [Part] {
    match site {
        15 => &[Milk, Linen, Roller],
        17 => &[Fire, Skimmer, Pot, Ada, Carter, Batch],
        19 => &[Lip, Lid, Copper, Jar],
        21 => &[Beam, Axle, Slings, Eye, Shaft, Serving, Queue],
        32 => &[FloodShaft, Strap, Shelter, BootLoop],
        _ => &[],
    }
}
pub(super) fn handle(p: Part) -> Handle {
    match p {
        Milk | Linen | Roller | Fire | Lip | Eye | Shaft | FloodShaft => Handle::Rail,
        Skimmer | Lid | Beam | Strap | Batch => Handle::Loose,
        _ => Handle::Touch,
    }
}
pub(super) const fn at(x: f32, y: f32) -> Point {
    Point::new(x, y)
}
pub(super) fn flood_x(t: f32) -> f32 {
    87. + 148. * t
}
pub(super) fn point(p: Part, s: Shift) -> Point {
    let k = s.load;
    match p {
        Milk => at(66., 348.),
        Linen => at(139., 369.),
        Roller => at(s.board.x(), 357.),
        Fire => at(102. + 65. * s.heat, 392.),
        Skimmer if s.spoon => at(164., 329.),
        Skimmer => at(204., 321.),
        Batch => {
            let f = crate::physics::traverse::actor_get;
            at(f(0) - 17. * 960. - 8. * f(5), f(1) - 42.)
        }
        Pot => at(162., 353.),
        Ada => at(75., ground(17, 66.) - 55.),
        Carter => at(241., ground(17, 253.) - 57.),
        Lip => at(83. + 144. * k.share, 299.),
        Lid if k.lid => at(100., 340.),
        Lid => at(247., 321.),
        Copper => at(100., 345.),
        Jar => at(217., 349.),
        Beam => match k.rig {
            1 => at(151., 385.),
            2 => at(72., 320.),
            _ => at(88., 360.),
        },
        Axle => at(151., 385.),
        Slings => at(72., 320.),
        Eye => at(106. + 103. * k.eye, 306.),
        Shaft => {
            let x = location(k.travel);
            let hands = k.hands(21, x);
            at(x + 25., hands[1].y + 5.)
        }
        Serving => at(295., 338.),
        Queue => at(909., 374.),
        FloodShaft => {
            let x = flood_x(s.rescue);
            at(x + 25., k.hands(32, x)[1].y + 4.)
        }
        BootLoop => boot_loop(s),
        Strap if s.buckled => boot_loop(s),
        Strap => at(144., ground(32, 144.) - 28.),
        Shelter => at(245., 337.),
    }
}
fn boot_loop(s: Shift) -> Point {
    let x = flood_x(s.rescue);
    let hands = s.load.hands(32, x);
    at(x - 16., (hands[0].y + hands[1].y) * 0.5 + 14.)
}
pub(super) fn available(p: Part, s: Shift) -> bool {
    match p {
        Milk | Linen | Roller => !s.kettle,
        Batch => s.shape > 0 && !s.kettle,
        Fire | Skimmer => s.shape > 0 && s.tasted != 3,
        Lip | Lid | Beam | Eye => s.tasted == 3 && s.served == 0 && s.load.travel < 0.008,
        Shaft => s.load.rig > 0 && s.served == 0,
        Serving => s.served == 0 && s.load.travel >= 0.99,
        Strap => s.served == 2 && !s.buckled,
        FloodShaft => s.served > 0 && s.rescue < 1.,
        _ => true,
    }
}
pub(super) fn visible(p: Part, s: Shift) -> bool {
    match p {
        Batch => {
            s.shape > 0
                && !s.kettle
                && (0.0..960.).contains(&(crate::physics::traverse::actor_get(0) - 17. * 960.))
        }
        Shaft => s.load.rig > 0,
        FloodShaft | Shelter => s.served > 0,
        Strap | BootLoop => s.served == 2,
        _ => true,
    }
}
pub(super) fn object(p: Part, s: Shift) -> Prop {
    let engaged = match p {
        Roller => s.shape > 0,
        Skimmer => s.spoon,
        Ada | Carter => s.tasted > 0,
        Lid => s.load.lid,
        Beam => s.load.rig != 0,
        Serving => s.served != 0,
        Strap => s.buckled,
        Shelter => s.rescue >= 1.,
        _ => false,
    };
    let mut out = Prop::material(p as u16, point(p, s), engaged, available(p, s));
    if matches!(p, Shaft | FloodShaft) {
        let (scene, center) = if p == Shaft {
            (21, location(s.load.travel))
        } else {
            (32, flood_x(s.rescue))
        };
        let [rear, front] = s.load.hands(scene, center);
        out.angle = (front.y - rear.y).atan2(front.x - rear.x);
    }
    out.visible = visible(p, s);
    out.handle = Some(handle(p));
    out
}
