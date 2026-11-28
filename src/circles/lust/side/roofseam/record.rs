use super::rain::{CELLS, Canvas};
use super::work::{BANK, GIVE, START, Shift};
pub(super) const WIDTH: usize = 12 + CELLS;
pub(super) fn field(s: Shift, i: usize) -> f32 {
    let c = s.cloth;
    match i {
        0 => s.stage.into(),
        1 => c.setting,
        2 => c.angle,
        3 => c.speed,
        4 => c.belly,
        5 => c.spill,
        6 => c.landing,
        7 => s.x,
        8 => s.velocity,
        9 => s.effort,
        10 => s.heat,
        11 => s.soaked.into(),
        _ => c.hem.get(i.wrapping_sub(12)).copied().unwrap_or_default(),
    }
}
fn material(r: &[f32; WIDTH]) -> Option<Canvas> {
    let hem: [f32; CELLS] = r[12..].try_into().ok()?;
    if !(-1. ..=1.).contains(&r[1])
        || !(-1.2..=1.1).contains(&r[2])
        || r[3].abs() > 5.
        || !(0. ..=1.4).contains(&r[4])
        || !r[5..7].iter().all(|n| (0. ..=2.7).contains(n))
        || !hem.iter().all(|v| (0. ..=0.81).contains(v))
    {
        return None;
    }
    Some(Canvas {
        setting: r[1],
        angle: r[2],
        speed: r[3],
        belly: r[4],
        spill: r[5],
        landing: r[6],
        hem,
    })
}
fn position(s: Shift) -> bool {
    if !matches!(s.stage, 2 | 4) && s.velocity != 0. {
        return false;
    }
    match s.stage {
        1 => s.x == START && s.heat == 0. && !s.soaked,
        2 => s.heat == 0.,
        3 => s.x == BANK && s.heat == s.effort,
        4 => s.heat >= 0.10,
        5 => s.soaked && s.heat == 0. && (-46. ..=1.).contains(&s.x),
        6 | 7 => s.x == GIVE && s.heat >= 0.10,
        _ => false,
    }
}
pub(super) fn read(r: [f32; WIDTH], frontier: u32) -> Option<Shift> {
    let stage = crate::core::checkpoint::slot(r[0], 7)?;
    if stage == 0 {
        let fresh = Shift::new();
        return (r == std::array::from_fn(|i| field(fresh, i))).then_some(fresh);
    }
    if frontier < 14
        || !(BANK..=GIVE).contains(&r[7])
        || r[8].abs() > 43.
        || !r[9..11].iter().copied().all(crate::core::checkpoint::unit)
        || !crate::core::checkpoint::bit(r[11])
    {
        return None;
    }
    let s = Shift {
        cloth: material(&r)?,
        stage,
        x: r[7],
        velocity: r[8],
        effort: r[9],
        heat: r[10],
        soaked: r[11] == 1.,
    };
    position(s).then_some(s)
}
