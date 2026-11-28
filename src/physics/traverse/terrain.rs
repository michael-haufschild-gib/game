//! Each table follows the ground from left to right, in stage coordinates.
//! Ladders overlay the collision profile. The same spans are exported for art.
pub(super) const WIDTH: f32 = 960.0;
pub(super) const DECK: f32 = 423.0;

#[derive(Clone, Copy, PartialEq)]
#[repr(u8)]
pub(crate) enum Kind {
    Floor,
    Gap,
    Ledge,
    Ladder,
    Pool,
    Overhead,
}

#[derive(Clone, Copy)]
pub(crate) struct Span {
    pub(super) kind: Kind,
    pub(super) left: f32,
    pub(super) right: f32,
    pub(super) y0: f32,
    pub(super) y1: f32,
    pub(super) water: f32,
}
impl Span {
    pub(crate) const fn new(kind: Kind, left: f32, right: f32, y0: f32, y1: f32, water: f32) -> Self {
        Self {
            kind,
            left,
            right,
            y0,
            y1,
            water,
        }
    }
    pub(super) fn height(self, x: f32) -> f32 {
        let u = ((x - self.left) / (self.right - self.left).max(0.01)).clamp(0.0, 1.0);
        self.y0 + u * (self.y1 - self.y0)
    }
    fn shift(self, origin: f32) -> Self {
        Self {
            left: self.left + origin,
            right: self.right + origin,
            ..self
        }
    }
    fn projected(mut self,scene:u32)->Self {
        if scene==40 && self.kind==Kind::Floor {
            if self.right==885. {self.y1=crate::circles::heresy::side::peepshow::toe();}
            if self.left==885. {self.y0=crate::circles::heresy::side::peepshow::toe();}
        }
        if scene==59 && self.kind==Kind::Floor
            && let Some((left,right))=crate::circles::treachery::side::breakwater::segment(self.left,self.right) {
            self.y0=left;
            self.y1=right;
        }
        self
    }
}
pub(crate) const fn slope(x: f32, end: f32, y: f32, to: f32) -> Span {
    Span::new(Kind::Floor, x, end, y, to, 0.0)
}
pub(crate) const fn deck(x: f32, end: f32) -> Span {
    slope(x, end, DECK, DECK)
}
pub(crate) const fn gap(x: f32, end: f32, bottom: f32) -> Span {
    Span::new(Kind::Gap, x, end, bottom, bottom, 0.0)
}
pub(crate) const fn ledge(x: f32, end: f32, top: f32) -> Span {
    Span::new(Kind::Ledge, x, end, top, top, 0.0)
}
pub(crate) const fn ladder(x: f32, top: f32, bottom: f32) -> Span {
    Span::new(Kind::Ladder, x, x, top, bottom, 0.0)
}
pub(crate) const fn pool(x: f32, end: f32, bottom: f32, surface: f32) -> Span {
    Span::new(Kind::Pool, x, end, bottom, bottom, surface)
}

pub(crate) const fn overhead(x: f32, end: f32, left: f32, right: f32) -> Span {
    Span::new(Kind::Overhead, x, end, left, right, 0.)
}

const FLAT: &[Span] = &[deck(0., 960.)];

pub(super) fn profile(scene: u32) -> &'static [Span] {
    if let Some(spans)=crate::circles::treachery::side::daylight::floors::profile(scene){return spans;}
    if scene == 63 {
        return crate::circles::treachery::terrain::SQUARE;
    }
    const CHAPTERS: [&[&[Span]; 7]; 9] = [
        &crate::circles::limbo::terrain::SCENES,
        &crate::circles::lust::terrain::SCENES,
        &crate::circles::gluttony::terrain::SCENES,
        &crate::circles::greed::terrain::SCENES,
        &crate::circles::wrath::terrain::SCENES,
        &crate::circles::heresy::terrain::SCENES,
        &crate::circles::violence::terrain::SCENES,
        &crate::circles::fraud::terrain::SCENES,
        &crate::circles::treachery::terrain::SCENES,
    ];
    CHAPTERS
        .get(scene as usize / 7)
        .map_or(FLAT, |chapter| chapter[scene as usize % 7])
}

pub(super) fn sample(world: f32) -> Span {
    let room = (world.max(0.0) / WIDTH).floor() as u32;
    let origin = room as f32 * WIDTH;
    let local = world - origin;
    profile(room)
        .iter()
        .find(|r| {
            !matches!(r.kind, Kind::Ladder | Kind::Overhead) && local >= r.left && local < r.right
        })
        .copied()
        .unwrap_or(FLAT[0])
        .projected(room)
        .shift(origin)
}

pub(super) fn walking(world:f32,feet:f32)->Span {
    crate::circles::heresy::side::chairlight::tread(world,feet).or_else(||crate::circles::limbo::side::orchestra::tread(world,feet))
        .or_else(||crate::circles::treachery::side::icehands::tread(world,feet))
        .map_or_else(||sample(world),|(left,right,above,below)|slope(left,right,above,below))
}

pub(super) fn ceiling(world: f32) -> Option<f32> {
    let room = (world.max(0.) / WIDTH).floor() as u32;
    let x = world - room as f32 * WIDTH;
    profile(room)
        .iter()
        .find(|r| r.kind == Kind::Overhead && x >= r.left && x < r.right)
        .map(|r| r.height(x))
}

pub(super) fn low_at(x: f32) -> bool {
    ceiling(x).is_some_and(|ceil| sample(x).height(x) - ceil < 70.)
}

pub(super) fn ladder_at(edge: f32) -> bool {
    let room = (edge / WIDTH).floor() as u32;
    let local = edge - room as f32 * WIDTH;
    profile(room)
        .iter()
        .any(|s| s.kind == Kind::Ladder && (s.left - local).abs() < 1.0)
}

pub(super) fn field(scene: u32, i: u32, field: u32) -> f32 {
    let Some(span) = profile(scene).get(i as usize) else {
        return 0.0;
    };
    let s = span.projected(scene).shift(scene as f32 * WIDTH);
    match field {
        0 => f32::from(s.kind as u8),
        1 => s.left,
        2 => s.right,
        3 => s.y0,
        4 => s.y1,
        5 => s.water,
        _ => 0.0,
    }
}
