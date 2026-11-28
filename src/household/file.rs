pub(super) const EYE: u32 = 1;
pub(super) const TICKET: u32 = 2;
pub(super) const MEALS: u32 = 4;
pub(super) const ROUND: u32 = 8;
pub(super) const FREIGHT: u32 = 16;
pub(super) const HASP: u32 = 32;
pub(super) const BINA: u32 = 64;
pub(super) const JOIN: u32 = 128;
pub(super) const VERA: u32 = 256;
pub(super) const VERSO: u32 = 512;

#[derive(Clone, Copy)]
pub(super) struct Docket {
    pub marks: u32,
    pub draft: u32,
    pub claims: [u32; 2],
    pub clipped: u32,
}
impl Docket {
    pub(super) const fn empty() -> Self {
        Self {
            marks: 0,
            draft: 0,
            claims: [0; 2],
            clipped: 0,
        }
    }
    pub(super) fn has(self, marks: u32) -> bool {
        self.marks & marks == marks
    }
    pub(super) fn encode(self) -> u32 {
        self.marks
            | self.draft << 10
            | self.claims[0] << 12
            | self.claims[1] << 14
            | self.clipped << 16
    }
    pub(super) fn supports(self, person: usize) -> bool {
        if person == 0 {
            return self.has(BINA);
        }
        self.has(MEALS | ROUND | FREIGHT | VERA) && self.draft == 2
    }
    fn consistent(self) -> bool {
        let ancestry = [
            (TICKET, EYE),
            (MEALS, TICKET),
            (ROUND, TICKET),
            (FREIGHT, TICKET),
            (BINA, HASP),
            (JOIN, TICKET),
            (VERA, JOIN),
            (VERSO, TICKET),
        ];
        let witnessed = ancestry
            .iter()
            .all(|&(mark, source)| !self.has(mark) || self.has(source));
        let filed = (0..2).all(|i| {
            self.clipped & (1 << i) == 0 || (self.supports(i) && self.claims[i] == [1, 2][i])
        });
        witnessed && filed && (self.draft == 0 || self.has(TICKET))
    }
    pub(super) fn decode(raw: u32, frontier: u32) -> Option<Self> {
        if raw >= 1 << 18 {
            return None;
        }
        let file = Self {
            marks: raw & 1023,
            draft: (raw >> 10) & 3,
            claims: [(raw >> 12) & 3, (raw >> 14) & 3],
            clipped: raw >> 16,
        };
        let gates = [
            (4, EYE | TICKET),
            (18, MEALS | VERSO),
            (25, ROUND | FREIGHT),
            (29, HASP | BINA),
            (51, JOIN | VERA),
        ];
        let reached = gates
            .iter()
            .all(|&(room, bits)| frontier >= room || file.marks & bits == 0);
        let public = frontier >= 63 || file.claims == [0; 2];
        let counted = file.draft == 0 || frontier >= 25;
        (reached && public && counted && file.draft < 3 && file.consistent()).then_some(file)
    }
}
