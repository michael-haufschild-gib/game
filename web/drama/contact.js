const WIDTH = 960;

export function readAtHand(j,exchange) {
  if(!exchange.mark.observation)return false;
  j.evidence.record(exchange.scene,"inspections");
  j.line(exchange.mark.observation);
  j.input.focus=-1;
  j.store();
  return true;
}

export class Exchange {
  constructor(trail, scene, mark) {
    this.scene = scene;
    this.mark = mark;
    this.x = scene * WIDTH + mark.x;
    this.y = mark.y;
    const toward=mark.palmSide?-mark.palmSide:Math.sign(this.x-trail.x)||1;
    const reach=mark.palmSide?27:20;
    this.facing = trail.safeSide(this.x,toward);
    const preferred = this.x - this.facing * reach;
    if (trail.reachable(preferred) !== preferred) this.facing *= -1;
    this.stance = this.x - this.facing * reach;
    if(mark.personal) {
      this.facing=trail.facing;
      this.stance=trail.x;
      this.x=trail.x+this.facing*17;
      this.y=trail.feet-28;
    }
    this.phase = "approach";
    this.progress = 0;
    this.applied = false;
    trail.walk(this.stance, this.y + 39);
    trail.frameWork(this.x);
  }
  tick(trail, dt) {
    if (this.phase === "approach") {
      if (Math.abs(trail.x - this.stance) > 2.4 || !trail.supported) return false;
      this.phase = "reach";
    }
    this.progress = Math.min(1, this.progress + dt / 0.44);
    if (this.progress < 1) return false;
    if (this.phase === "withdraw") return true;
    this.phase = "withdraw";
    this.progress = 0;
    return false;
  }
  pose(trail) {
    const actor = trail.x;
    const t = this.phase === "withdraw" ? 1 - this.progress : this.progress;
    const weight = t * t * (3 - 2 * t);
    const wrist = actor + this.facing * 11;
    const y = trail.feet - 45;
    return { room: this.scene, propId: -1, phase: this.phase, mode: "inspect", tool: "hand",
      targetWorldX: this.x, targetY: this.y, handWorldX: wrist + (this.x - wrist) * weight,
      handY: y + (this.y - y) * weight, contactWorldX: this.x, contactY: this.y,
      pivotWorldX: this.x, pivotY: this.y, contacted: this.applied, load: 0.12,
      progress: this.progress, facing: this.facing, effortTime: 0 };
  }
}
