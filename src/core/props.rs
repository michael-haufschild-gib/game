//! Material silhouettes and interaction geometry shared with the renderer.

#[derive(Clone, Copy)]
pub(crate) struct Point {
    pub(crate) x: f32,
    pub(crate) y: f32,
}

impl Point {
    pub(crate) const fn new(x: f32, y: f32) -> Self {
        Self { x, y }
    }

    pub(crate) fn distance(self, other: Self) -> f32 {
        (self.x - other.x).hypot(self.y - other.y)
    }

    pub(crate) fn valid(self) -> bool {
        self.x.is_finite() && self.y.is_finite()
    }
}

#[derive(Clone, Copy)]
#[repr(u8)]
pub(crate) enum Kind {
    Ballast,
    Cradle,
    Gate,
    Register,
    Lamp,
    Seat,
    Screen,
    Post,
    DryBag,
    WetBag,
    Step,
    Pawl,
    Exit,
    ShortBrace,
    LongBrace,
    Flat,
    Door,
    Mortise,
    Hook,
    Diverter,
    Equalizer,
    Shelf,
    Boot,
    Gauge,
    Arm,
    Rod,
    Stool,
    Shutter,
    Latch,
    Bench,
    Pin,
    Fulcrum,
    Signatures,
    // 33 through 47 belong to the wind machinery.
    WristEye = 48,
    ElbowEye,
    BeamSocket,
    CorkFloat,
    UpperIntake,
    LowerIntake,
    FeedValve,
}

#[derive(Clone, Copy, PartialEq)]
#[repr(u8)]
pub(crate) enum Pose {
    Rest,
    Held,
    Active,
}

#[derive(Clone, Copy, PartialEq)]
#[repr(u8)]
pub(crate) enum Handle {
    Loose = 1,
    Rail = 2,
    Touch = 3,
}

#[derive(Clone, Copy)]
pub(crate) struct Prop {
    kind: u16,
    pub(crate) at: Point,
    pub(crate) angle: f32,
    pub(crate) pose: Pose,
    pub(crate) visible: bool,
    pub(crate) interactive: bool,
    pub(crate) handle: Option<Handle>,
}

impl Prop {
    pub(crate) fn new(kind: Kind, at: Point) -> Self {
        Self::material(kind as u16, at, false, false)
    }

    pub(crate) fn staged(kind: Kind, at: Point, active: bool, interactive: bool) -> Self {
        Self::material(kind as u16, at, active, interactive)
    }

    pub(crate) fn material(kind: u16, at: Point, active: bool, interactive: bool) -> Self {
        Self {
            kind,
            at,
            interactive,
            angle: 0.0,
            pose: if active { Pose::Active } else { Pose::Rest },
            visible: true,
            handle: None,
        }
    }

    pub(crate) fn field(self, field: u32) -> f32 {
        match field {
            0 => f32::from(self.kind),
            1 => self.at.x,
            2 => self.at.y,
            3 => self.angle,
            4 => f32::from(self.pose as u8),
            5 => f32::from(self.visible),
            6 => f32::from(self.interactive),
            7 => self.handle.map_or(0.0, |handle| f32::from(handle as u8)),
            _ => 0.0,
        }
    }
}
