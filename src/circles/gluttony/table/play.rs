use super::*;

impl Kitchen for Table {
    const PROPS: u32 = 12;
    const HANDLES: u32 = 8;
    const FIELDS: usize = 12;

    fn item(&self, id: u32, g: &Grip) -> Option<Prop> {
        let edit = !self.printed;
        let mut p = match id {
            0..=2 => {
                let x = self.x(id as usize, g);
                Prop::material(224, Point::new(x, self.height(x, g) - 20.), false, edit)
            }
            3..=5 => Prop::material(
                202,
                Point::new(self.x(id as usize, g), 403.),
                self.level[id as usize - 3] > 0.65,
                edit,
            ),
            6 => Prop::material(
                4,
                Point::new(g.at(6).map_or(self.lamp, |p| p.x.clamp(275., 575.)), 255.),
                true,
                edit,
            ),
            7 => Prop::material(
                225,
                Point::new(704., self.height(704., g)),
                self.tilt > 0.025,
                edit,
            ),
            8 => Prop::material(
                226,
                Point::new(691., 267.),
                self.arranged(g),
                edit && self.arranged(g),
            ),
            9..=11 => Prop::material(
                17,
                self.stream(id as usize - 9, g),
                self.flows(g)[id as usize - 9] > 0.08,
                false,
            ),
            _ => return None,
        };
        if id == 7 || id < 3 {
            p.angle = self.angle(g);
        }
        Some(p)
    }

    fn drop_at(&mut self, id: u32, p: Point) {
        match id {
            0..=2 => place(&mut self.boards, id as usize, p.x),
            3..=5 => place(&mut self.basins, id as usize - 3, p.x),
            6 => self.lamp = p.x.clamp(275., 575.),
            7 => {
                self.tilt = ((p.y - TABLE_Y) / (704. - CENTRE))
                    .atan()
                    .clamp(-0.16, 0.23)
            }
            _ => {}
        }
    }

    fn touch(&mut self, id: i32) {
        if id == 8 && self.arranged(&Grip::default()) {
            self.printed = true;
        }
    }

    fn tick(&mut self, dt: f32, g: &Grip) {
        if self.printed {
            return;
        }
        let bowls: [Point; 3] = std::array::from_fn(|i| Point::new(self.x(i + 3, g), 403.));
        for (i, flow) in self.flows(g).into_iter().enumerate() {
            if let Some(b) = nearest(self.stream(i, g), &bowls, 21.0) {
                self.level[b] = (self.level[b] + dt * flow * 1.25).min(1.);
            }
        }
    }

    fn meter(&self, i: u32, g: &Grip) -> f32 {
        match i {
            0 => self.level.iter().sum::<f32>() / 3.,
            2 => self.angle(g),
            3 => f32::from(self.printed),
            4 => self.level[0],
            5 => self.level[1],
            6 => self.flows(g).into_iter().sum(),
            7 => self.level[2],
            _ => 0.,
        }
    }

    fn saved(&self, i: usize) -> f32 {
        scalar(
            &[
                self.boards[0],
                self.boards[1],
                self.boards[2],
                self.basins[0],
                self.basins[1],
                self.basins[2],
                self.level[0],
                self.level[1],
                self.level[2],
                self.lamp,
                self.tilt,
                f32::from(self.printed),
            ],
            i,
        )
    }

    fn restore(d: &[f32]) -> Option<Self> {
        let &[a, b, c, x, y, z, l, m, n, lamp, tilt, end] = d else {
            return None;
        };
        if ![a, b, c, x, y, z]
            .iter()
            .all(|v| (269.0..=708.0).contains(v))
        {
            return None;
        }
        if ![l, m, n].into_iter().all(unit)
            || !(275.0..=575.0).contains(&lamp)
            || !(-0.16..=0.23).contains(&tilt)
            || !crate::core::checkpoint::bit(end)
        {
            return None;
        }
        if crowded(&[a, b, c]) || crowded(&[x, y, z]) {
            return None;
        }
        let t = Self {
            boards: [a, b, c],
            basins: [x, y, z],
            level: [l, m, n],
            lamp,
            tilt,
            printed: end == 1.,
        };
        (!t.printed || t.arranged(&Grip::default())).then_some(t)
    }
}
