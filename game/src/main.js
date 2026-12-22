// The Clockmaker's Vault — boot, render loop, keyboard shortcuts.
// Mouse does the escaping; keys help: H hint, M mute, Esc close, R restart.

import { H, W } from "./config.js";
import { buttonAt, handleClick, hotspotAt } from "./input.js";
import { drawRoom } from "./render-room.js";
import { drawEscaped, drawHud, drawOverlay, drawTitle } from "./render-ui.js";
import { applyShot } from "./shots.js";
import { currentHint, keypadPress, newGame, say } from "./state.js";
import { isMuted, setMuted, sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let state = newGame();
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot) applyShot(state, shot, performance.now());

let mouse = { x: -100, y: -100 };

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H, 1.15);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener("resize", fitCanvas);
fitCanvas();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener("mousemove", (event) => { mouse = toGame(event); });
canvas.addEventListener("click", (event) => {
  const { x, y } = toGame(event);
  handleClick(state, x, y, performance.now());
});

window.addEventListener("keydown", (event) => {
  const now = performance.now();
  const key = event.key.toLowerCase();
  if (key === "escape" && state.overlay) {
    state.overlay = null;
  } else if (key === "m") {
    setMuted(!isMuted());
    say(state, isMuted() ? "Sound off. The clock keeps its counsel." : "Sound on.", now, 2.4);
  } else if (key === "h" && state.screen === "room") {
    say(state, `Hint: ${currentHint(state)}`, now, 5);
    state.lastProgressAt = now;
  } else if (key === "r" && state.screen === "escaped") {
    state = newGame();
    state.screen = "room";
    state.startedAt = now;
    state.lastProgressAt = now;
    say(state, "Locked in again. The rug, the painting, the stopped clock…", now, 5);
  } else if (state.overlay === "keypad" && /^[0-9]$/.test(key)) {
    const result = keypadPress(state, key, now);
    if (result === "unlock") { sfx.chime(); state.overlay = null; }
    else if (result === "locked") sfx.buzz();
    else sfx.tick();
  }
});

function frame(now) {
  if (state.screen === "room" && !shot) {
    state.elapsed = now - state.startedAt;
  }
  if (state.screen === "escaped") {
    drawEscaped(ctx, state, now);
  } else {
    const hover = state.screen === "room" && !state.overlay && mouse.y <= 652
      ? hotspotAt(mouse.x, mouse.y)
      : null;
    drawRoom(ctx, state, now, hover);
    if (state.screen === "title") drawTitle(ctx, state, now);
    else {
      drawHud(ctx, state, now);
      drawOverlay(ctx, state, now,
        state.overlay ? buttonAt(state, mouse.x, mouse.y) : null);
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
