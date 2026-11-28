import { bellPosition, touchesCord } from "../compose/bell.js";
import { coordinates } from "../../engine/viewport.js";
import { readingCaption } from "../../circles/06-heresy/chapel-voices/caption.js";

const names = ["Drowned Bell", "The Understudy’s Seat", "Sandbag Stairs", "The Chalk Carpenter",
  "Four Feet of Water", "The Little Usher", "The Uncounted Row"];
const circles = ["Limbo", "Lust", "Gluttony", "Greed", "Wrath", "Heresy", "Violence", "Fraud", "Treachery"];
const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

export function interfaceView() {
  const byId = (id) => document.getElementById(id);
  const house = byId("theatre");
  const caption = byId("rope-caption");
  const line = byId("line");
  const place = byId("location");
  const titles = byId("surtitles");
  const showReader=readingCaption(titles);
  return {
    picture: byId("picture"),
    projection: byId("projection"),
    sound: byId("sound"),
    ready(started) {
      document.documentElement.dataset.arrival=started?"return":"opening";
      document.documentElement.style.removeProperty("--printed-wing");
      house.dataset.ready="true";
    },
    line(message) { if (line.textContent !== message) line.textContent = message; },
    loading(message) { byId("load").textContent = message; },
    mute(muted) {
      byId("sound").setAttribute("aria-pressed", String(muted));
      byId("sound").setAttribute("aria-label", muted ? "Enable sound" : "Mute sound");
      byId("sound-label").textContent = muted ? "Sound off" : "Sound on";
    },
    stageLayout(playing) {
      const started = String(playing);
      if (house.dataset.started !== started) house.dataset.started = started;
    },
    display(state, view, canvas) {
      titles.hidden = !state.started;
      const name = state.sceneName ?? names[state.scene] ?? circles[state.circle];
      const label = state.isEpilogue ? name : `Circle ${numerals[state.circle]} · ${circles[state.circle]} / ${name}`;
      if (place.textContent !== label) place.textContent = label;
      if (!state.started) {
        const rect = canvas.getBoundingClientRect();
        const cord = `${rect.left + (bellPosition.x - view.x) * view.scale}px`;
        caption.style.left = cord;
        caption.style.setProperty("--cord-x",cord);
        caption.style.top = `${rect.top + (bellPosition.y + 235 - view.y) * view.scale}px`;
      }
      this.line(state.narrative);
      showReader(state.chapelCaption);
    },
  };
}

export function connectHands(ui, journey, audio, getView) {
  const target = ui.picture;
  let pointer = null;
  function point(event) {
    const { canvas, view } = getView();
    return coordinates(event, canvas, view);
  }
  target.addEventListener("pointerdown", (event) => {
    if (pointer !== null || event.button !== 0) return;
    const p = point(event);
    audio.contact();
    target.focus({ preventScroll: true });
    if (!journey.started) {
      if (touchesCord(p.x, p.y)) journey.start();
      return;
    }
    pointer = event.pointerId;
    target.setPointerCapture(pointer);
    journey.down(p.x, p.y, p.radius,p.screenX);
  });
  target.addEventListener("pointermove", (event) => {
    if (event.pointerId !== pointer) return;
    const p = point(event);
    journey.move(p.x, p.y,p.screenX);
  });
  target.addEventListener("pointerup", (event) => {
    // A touch grants user activation (and so audio) on release, not on press.
    audio.contact();
    if (event.pointerId !== pointer) return;
    pointer = null;
    const p = point(event);
    journey.up(p.x, p.y,p.screenX);
  });
  const cancel = () => {
    if (pointer !== null) { pointer = null; journey.cancel(); }
  };
  target.addEventListener("lostpointercapture", cancel);
  target.addEventListener("pointercancel", cancel);
  return cancel;
}

export function connectKeys(ui, journey, audio) {
  ui.picture.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    audio.contact();
    if (!journey.started && ["Enter", " "].includes(event.key)) {
      event.preventDefault();
      journey.start();
      return;
    }
    const modified = event.shiftKey && ["Tab","ArrowLeft","ArrowRight"].includes(event.key);
    const key = modified ? "Shift+" + event.key : event.key;
    if (journey.key(key)) event.preventDefault();
  });
}
