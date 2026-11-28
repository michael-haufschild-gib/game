use super::ports::{ear, point};
use super::score::Score;
use crate::core::props::{Handle, Point, Prop};
#[derive(Clone, Copy, PartialEq)]
#[repr(u16)]
pub(super) enum Part {
    Beater = 1000,
    BlueHorn,
    HouseHorn,
    Cap,
    ShortStop,
    ReturnStop,
    Elbow,
    PublicJoint,
    StairJoint,
    AltoKey,
    TenorKey,
    Piston,
    OldVoice,
    Felt,
    KeepBox,
    StreetBatten,
    ReturnSpring,
    ArchiveLink,
    RehearsalLead,
    ParadeSocket,
    WorkingSocket,
    Audition,
    Performance,
}
use Part::*;
pub(super) fn rig(site: usize, s: Score) -> &'static [Part] {
    match site {
        7 => &[Beater, Cap, ShortStop, ReturnStop, BlueHorn, HouseHorn],
        10 => &[
            Elbow,
            PublicJoint,
            StairJoint,
            Cap,
            ShortStop,
            ReturnStop,
            AltoKey,
            TenorKey,
            BlueHorn,
            HouseHorn,
        ],
        12 => &[Piston, AltoKey, TenorKey, BlueHorn, HouseHorn],
        36 => &[
            OldVoice,
            Felt,
            KeepBox,
            ArchiveLink,
            StreetBatten,
            ReturnSpring,
            BlueHorn,
            HouseHorn,
        ],
        54 => &[
            RehearsalLead,
            ParadeSocket,
            WorkingSocket,
            Cap,
            ReturnStop,
            Audition,
            BlueHorn,
            HouseHorn,
        ],
        63 if s.rehearsed => &[Performance, BlueHorn, HouseHorn],
        _ => &[],
    }
}
fn layout(site: usize) -> (f32, f32) {
    match site {
        7 => (567., 373.),
        10 => (64., 372.),
        12 => (70., 337.),
        36 => (223., 370.),
        54 => (251., 377.),
        _ => (76., 388.),
    }
}
fn coordinates(p: Part, s: Score) -> (f32, f32) {
    match p {
        Beater | Performance => (23., 0.),
        Cap => (67., 26.),
        ShortStop => (98., 22.),
        ReturnStop => (146., 22.),
        Elbow => (9., 32.),
        PublicJoint => (40., 0.),
        StairJoint => (87., -12.),
        AltoKey => (122., -23.),
        TenorKey => (19., -19.),
        Piston => (14. + (s.length - 0.42) / 0.49 * 144., 13.),
        OldVoice => (31., 19.),
        Felt | RehearsalLead => (14., -11.),
        KeepBox | WorkingSocket => (91., -13.),
        StreetBatten | ParadeSocket => (51., 23.),
        ReturnSpring => (125., 18.),
        ArchiveLink => (9., 40.),
        Audition => (116., 4.),
        BlueHorn | HouseHorn => (0., 0.),
    }
}
fn cap(site: usize, s: Score) -> u8 {
    match site {
        7 => s.loft,
        10 => s.stop,
        _ => u8::from(s.damper) * 2,
    }
}
fn seated(site: usize, p: Part, s: Score) -> Part {
    match p {
        Cap => [Cap, ShortStop, ReturnStop][usize::from(cap(site, s))],
        Elbow => [Elbow, PublicJoint, StairJoint][usize::from(s.elbow)],
        Felt if s.felt => KeepBox,
        ArchiveLink => [ArchiveLink, StreetBatten, ReturnSpring][usize::from(s.choice)],
        RehearsalLead => [RehearsalLead, ParadeSocket, WorkingSocket][usize::from(s.lead)],
        x => x,
    }
}
pub(super) fn spot(site: usize, p: Part, s: Score) -> Point {
    if p == BlueHorn || p == HouseHorn {
        return ear(site, usize::from(p == HouseHorn));
    }
    let (x, y) = layout(site);
    let k = seated(site, p, s);
    let (dx, dy) = coordinates(k, s);
    point(x + dx, y + dy + if k != p { -5. } else { 0. })
}
pub(super) fn sliding_length(p: Point) -> f32 {
    0.42 + ((p.x - 84.) / 144.).clamp(0., 1.) * 0.49
}
pub(super) fn landing(site: usize, at: Point, s: Score, pair: [Part; 2]) -> u8 {
    pair.iter()
        .enumerate()
        .map(|(i, &p)| (i, spot(site, p, s).distance(at)))
        .filter(|(_, d)| *d < 20.)
        .min_by(|a, b| a.1.total_cmp(&b.1))
        .map_or(0, |(i, _)| i as u8 + 1)
}
pub(super) fn handle(p: Part) -> Handle {
    match p {
        Cap | Elbow | Felt | ArchiveLink | RehearsalLead => Handle::Loose,
        Piston => Handle::Rail,
        _ => Handle::Touch,
    }
}
fn possible(p: Part, site: usize, s: Score) -> bool {
    match p {
        ArchiveLink => s.marks == 63 && s.felt && !s.rehearsed,
        Felt => !s.rehearsed,
        RehearsalLead => s.choice != 0 && !s.rehearsed,
        Cap if site == 54 => s.choice != 0 && !s.rehearsed,
        Audition => s.choice > 0,
        Performance => s.rehearsed && (!s.played || s.choice == 1),
        Beater | Cap | Elbow | AltoKey | TenorKey | Piston | OldVoice => true,
        _ => false,
    }
}
pub(super) fn display(site: usize, p: Part, s: Score) -> Prop {
    let fixed = seated(site, p, s) != p;
    let done = matches!(p, Audition) && s.rehearsed || matches!(p, Performance) && s.played;
    let mut piece = Prop::material(
        p as u16,
        spot(site, p, s),
        fixed || done,
        possible(p, site, s),
    );
    piece.handle = Some(handle(p));
    piece
}
