//! One measuring cord beneath the carpenter's apron. Its course determines
//! the travel of the tread and the traced edge of the missing seating plan.
mod cord;
mod station;
use crate::core::props::Point;
pub(crate) use station::attach;
use std::cell::Cell;

#[derive(Clone, Copy, Default)]
struct Survey {
    course: u8,
    tied: bool,
    entered: bool,
    traced: bool,
    rise: f32,
    bench: f32,
}
thread_local! {
    static SURVEY:Cell<Survey>=Cell::new(Survey::default());
    static HAND:Cell<Option<(u8,Point)>>=const{Cell::new(None)};
}
impl Survey {
    fn end(self) -> Point {
        if self.tied {
            cord::EYE
        } else {
            cord::slack_end(self.course)
        }
    }
    const fn earned(self) -> bool {
        self.tied && self.course == 3
    }
    fn view(self) -> (u8, Point) {
        HAND.get().unwrap_or((self.course, self.end()))
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn understudy_reset() {
    SURVEY.set(Survey::default());
    HAND.set(None);
}
#[unsafe(no_mangle)]
pub extern "C" fn understudy_restore(
    course: u32,
    tied: u32,
    entered: u32,
    traced: u32,
    front: u32,
) -> u32 {
    if course > 3 || tied > 1 || entered > 1 || traced > 1 {
        return 0;
    }
    let mut s = Survey {
        course: course as u8,
        tied: tied != 0,
        entered: entered != 0,
        traced: traced != 0,
        ..Survey::default()
    };
    let reachable = front >= 4 || !s.entered;
    let touched = s.entered || course == 0 && !s.tied;
    let drawn = !s.traced || s.earned() && front >= 7;
    if !(reachable && touched && drawn) {
        return 0;
    }
    s.rise = if s.tied {
        (cord::pay(s.course, s.end()) / cord::TAKE).min(1.)
    } else {
        0.
    };
    SURVEY.set(s);
    HAND.set(None);
    1
}
#[unsafe(no_mangle)]
pub extern "C" fn understudy_step(dt: f32) {
    if !(0.0..=0.1).contains(&dt) {
        return;
    }
    let mut s = SURVEY.get();
    let x = crate::physics::traverse::actor_get(0);
    let y = crate::physics::traverse::actor_get(1);
    if (3. * 960. + 850. ..=4. * 960. + 42.).contains(&x) && y > 477. {
        s.entered = true;
    }
    let (course, tip) = s.view();
    let wanted = (cord::pay(course, tip) / cord::TAKE).min(1.);
    s.rise += (wanted - s.rise).clamp(-dt * 2.4, dt * 2.4);
    SURVEY.set(s);
}
#[unsafe(no_mangle)]
pub extern "C" fn understudy_trace(x: f32, signed: u32) {
    if !(290. ..=706.).contains(&x) || signed > 1 {
        return;
    }
    let mut s = SURVEY.get();
    s.bench = ((x - 490.) / 197.).clamp(0., 1.);
    if s.earned() && signed == 1 && s.bench > 0.96 {
        s.traced = true;
    }
    SURVEY.set(s);
}
#[unsafe(no_mangle)]
pub extern "C" fn understudy_read(field: u32) -> f32 {
    let s = SURVEY.get();
    let (course, end) = s.view();
    match field {
        0 => s.course.into(),
        1 => s.tied.into(),
        2 => s.entered.into(),
        3 => s.traced.into(),
        4 => s.rise,
        5 => course.into(),
        6 => end.x,
        7 => end.y,
        8 => cord::pay(course, end),
        9 => s.earned().into(),
        10 => {
            if s.traced {
                1.
            } else {
                s.bench
            }
        }
        _ => 0.,
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn understudy_bend(i: u32, axis: u32) -> f32 {
    let (course, _) = SURVEY.get().view();
    let bends = cord::points(course);
    if axis == 2 {
        return bends.len() as f32;
    }
    bends
        .get(i as usize)
        .map_or(0., |p| if axis == 0 { p.x } else { p.y })
}
