//! Two open basins joined by a weighted vertical gate.
//! Volumes are in well-capacity units, gate displacement in stage units.

const SOURCE_AREA: f32 = 2.0;
const WELL_AREA: f32 = 1.0;
const WATER: f32 = 2.45;
pub(crate) const TRAVEL: f32 = 60.0;
pub(crate) const MAX_DEPTH: f32 = WATER / (SOURCE_AREA + WELL_AREA);
const BALLAST: f32 = 7.0;
const BASKET: f32 = 1.5;
const GATE: f32 = 4.0;

#[derive(Default)]
pub(crate) struct Lock {
    opening: f32,
    speed: f32,
    well: f32,
    flow: f32,
}

impl Lock {
    pub(crate) fn tick(&mut self, elapsed: f32, loaded: bool) {
        let down = BASKET + if loaded { BALLAST } else { 0.0 };
        let acceleration = 580.0 * (down - GATE) / (down + GATE);
        self.speed += (acceleration - 3.2 * self.speed) * elapsed;
        let position = self.opening + self.speed * elapsed;
        self.opening = position.clamp(0.0, TRAVEL);
        if position != self.opening {
            self.speed = 0.0;
        }
        self.transfer(elapsed);
    }

    fn transfer(&mut self, elapsed: f32) {
        let head = (WATER - self.well) / SOURCE_AREA - self.well / WELL_AREA;
        let discharge = 0.92 * self.open_fraction() * head.max(0.0).sqrt();
        // The upstream volume is WATER - well, so every drop reaching the
        // receiver leaves the feeder. Stop exactly when the surfaces equalize.
        let volume = (discharge * elapsed).min((MAX_DEPTH - self.well).max(0.0));
        self.well += volume;
        self.flow = (volume / elapsed).clamp(0.0, 1.0);
    }

    pub(crate) fn open_fraction(&self) -> f32 {
        self.opening / TRAVEL
    }

    pub(crate) fn water_fraction(&self) -> f32 {
        self.well / MAX_DEPTH
    }

    pub(crate) fn flow(&self) -> f32 {
        self.flow
    }

    pub(crate) fn feeder_depth(&self) -> f32 {
        (WATER - self.well) / SOURCE_AREA
    }

    pub(crate) fn restore(water: f32, opening: f32) -> Self {
        Self {
            opening: opening * TRAVEL,
            well: water * MAX_DEPTH,
            speed: 0.0,
            flow: 0.0,
        }
    }
}
