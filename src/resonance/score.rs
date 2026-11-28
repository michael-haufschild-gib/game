//! Durable settings on the pipework and what its two singers have witnessed.
#[derive(Clone, Copy)]
pub(super) struct Score {
    pub marks: u8,
    pub loft: u8,
    pub elbow: u8,
    pub stop: u8,
    pub length: f32,
    pub felt: bool,
    pub choice: u8,
    pub lead: u8,
    pub damper: bool,
    pub rehearsed: bool,
    pub played: bool,
}
impl Default for Score {
    fn default() -> Self {
        Self {
            marks: 0,
            loft: 0,
            elbow: 0,
            stop: 0,
            length: 0.64,
            felt: false,
            choice: 0,
            lead: 0,
            damper: false,
            rehearsed: false,
            played: false,
        }
    }
}
impl Score {
    pub(super) fn packed(self) -> u32 {
        u32::from(self.marks)
            | u32::from(self.loft) << 6
            | u32::from(self.elbow) << 8
            | u32::from(self.stop) << 10
            | u32::from(self.felt) << 12
            | u32::from(self.choice) << 13
            | u32::from(self.lead) << 15
            | u32::from(self.damper) << 17
            | u32::from(self.rehearsed) << 18
            | u32::from(self.played) << 19
    }
    pub(super) fn read(bits: u32, length: f32, frontier: u32) -> Option<Self> {
        if bits >= 1 << 20 {
            return None;
        }
        let pair = |shift: u32| ((bits >> shift) & 3_u32) as u8;
        let flag = |shift: u32| bits & (1_u32 << shift) != 0;
        let s = Self {
            marks: (bits & 63) as u8,
            loft: pair(6),
            elbow: pair(8),
            stop: pair(10),
            length,
            felt: flag(12),
            choice: pair(13),
            lead: pair(15),
            damper: flag(17),
            rehearsed: flag(18),
            played: flag(19),
        };
        if [s.loft, s.elbow, s.stop, s.choice, s.lead].contains(&3) {
            return None;
        }
        let intent = s.choice == 0 || (s.felt && s.marks == 63);
        let ready = !s.rehearsed || (s.choice != 0 && s.damper && s.lead == 2);
        let public = !s.played || (s.rehearsed && frontier >= 63);
        ((0.42..=0.91).contains(&s.length) && intent && ready && public && s.earned(frontier))
            .then_some(s)
    }
    fn earned(self, frontier: u32) -> bool {
        let changes = [
            (7, self.loft != 0 || self.marks & 3 != 0),
            (10, self.elbow + self.stop != 0 || self.marks & 12 != 0),
            (12, self.length != 0.64 || self.marks & 48 != 0),
            (36, self.felt || self.choice != 0),
            (54, self.lead != 0 || self.damper || self.rehearsed),
        ];
        changes
            .iter()
            .all(|&(scene, changed)| !changed || frontier >= scene)
    }
}
