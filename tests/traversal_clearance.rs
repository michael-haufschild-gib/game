use ninth_bell::physics::traverse::{
    actor_get, actor_go, actor_reset, actor_stop, actor_tick, terrain, terrain_count,
};
use ninth_bell::scene_count;

#[test]
fn the_bread_wicket_requires_a_low_stroke_then_releases_a_runner_on_the_other_side() {
    let origin = 15. * 960.;
    let gate = origin + 918.;
    actor_reset(origin + 685., gate);
    actor_go(origin + 809., 423., 1);
    let mut saw_run = false;
    let mut saw_crawl = false;
    for _ in 0..270 {
        actor_tick(1. / 60.);
        saw_run |= actor_get(4) == 2.;
        if actor_get(4) == 8. {
            saw_crawl = true;
            assert!(actor_get(1) - 37. >= 382.);
            assert_eq!(actor_get(9), 0.);
        }
    }
    assert!(saw_run && saw_crawl);
    assert!((actor_get(0) - (origin + 809.)).abs() < 0.01);
    actor_stop();
    actor_tick(1. / 60.);
    assert_eq!(actor_get(4), 8.);
    let painted = (0..terrain_count(15)).any(|i| {
        terrain(15, i, 0) == 5.
            && terrain(15, i, 1) <= actor_get(0)
            && actor_get(0) < terrain(15, i, 2)
    });
    assert!(painted, "the exported roof must cover the crouching body");
    actor_go(gate, 423., 1);
    for _ in 0..400 {
        actor_tick(1. / 60.);
    }
    assert_eq!(actor_get(0), gate);
    assert_eq!(actor_get(4), 0.);
}

#[test]
fn the_live_route_can_be_crossed_and_retraced_without_teleports_or_a_floor_change_at_a_scene_seam()
{
    let end = scene_count() as f32 * 960. - 42.;
    actor_reset(42., end);
    for goal in [end, 42.] {
        actor_go(goal, 423., 1);
        let mut last = actor_get(0);
        for _ in 0..(end * 1.25) as usize {
            actor_tick(1. / 60.);
            let next = actor_get(0);
            assert!((next - last).abs() < 4.5, "discontinuous travel at {last}");
            last = next;
            if next == goal {
                break;
            }
        }
        assert_eq!(
            actor_get(0),
            goal,
            "stalled on the published route in pose {}",
            actor_get(4)
        );
    }
}
