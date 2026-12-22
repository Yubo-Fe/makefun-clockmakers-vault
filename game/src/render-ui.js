// HUD, inventory, title and escape screens, and the close-up overlays:
// the note, the painting, the bookshelf spines, the clock dial and the
// door keypad. Overlays are where locks are actually worked.

import { BOOK_COLOURS, ITEMS, PALETTE as P, SHELF_BOOKS } from "./config.js";
import { drawClockFace, drawPainting, rr } from "./render-room.js";
import { currentHint, progressStage } from "./state.js";

export const INVENTORY_Y = 664;
export const SLOT = 76;

export function inventorySlot(i) {
  return { x: 330 + i * (SLOT + 12), y: INVENTORY_Y, w: SLOT, h: 72 };
}

export function overlayButtons(state) {
  const buttons = [{ id: "close", x: 1136, y: 42, w: 96, h: 42, label: "✕ Close" }];
  if (state.overlay === "keypad") {
    const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
    digits.forEach((d, i) => {
      buttons.push({
        id: `key:${d}`,
        x: 520 + (i % 3) * 86, y: 330 + Math.floor(i / 3) * 74,
        w: 74, h: 62, label: d,
      });
    });
  }
  if (state.overlay === "clock") {
    buttons.push({ id: "clock:-60", x: 452, y: 560, w: 92, h: 52, label: "−1 hour" });
    buttons.push({ id: "clock:-5", x: 556, y: 560, w: 92, h: 52, label: "−5 min" });
    buttons.push({ id: "clock:+5", x: 660, y: 560, w: 92, h: 52, label: "+5 min" });
    buttons.push({ id: "clock:+60", x: 764, y: 560, w: 92, h: 52, label: "+1 hour" });
  }
  if (state.overlay === "books") {
    SHELF_BOOKS.forEach((colour, i) => {
      buttons.push({
        id: `book:${colour}`,
        x: 286 + i * 90, y: 210, w: 78, h: 320, label: colour,
      });
    });
  }
  return buttons;
}

function dim(ctx) {
  ctx.fillStyle = "rgba(10,7,6,0.72)";
  ctx.fillRect(0, 0, 1280, 752);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  rr(ctx, x + 10, y + 14, w, h, 16); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "#33261f");
  g.addColorStop(1, "#241a16");
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = "rgba(201,162,75,0.75)";
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
}

function button(ctx, b, hoverId) {
  const hot = hoverId === b.id;
  ctx.fillStyle = hot ? "#5d4630" : "#3d2d22";
  rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.strokeStyle = hot ? P.brassBright : "rgba(201,162,75,0.6)";
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
  ctx.fillStyle = P.paper;
  ctx.font = "700 21px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 8);
}

export function drawHud(ctx, state, now) {
  // objective ribbon
  ctx.fillStyle = "rgba(16,11,9,0.86)";
  rr(ctx, 18, 16, 470, 54, 12); ctx.fill();
  ctx.strokeStyle = "rgba(201,162,75,0.55)";
  ctx.lineWidth = 1.5;
  rr(ctx, 18, 16, 470, 54, 12); ctx.stroke();
  ctx.fillStyle = P.brassBright;
  ctx.font = "700 19px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("THE CLOCKMAKER'S VAULT", 36, 41);
  ctx.fillStyle = "rgba(239,227,194,0.85)";
  ctx.font = "italic 15px Georgia, serif";
  const locks = [state.drawerOpen, state.shelfOpen, state.clockOpen,
    state.padlockOpen, state.boltOpen].filter(Boolean).length;
  ctx.fillText(`Escape the room · ${locks} of 5 mechanisms open`, 36, 62);
  // timer
  const secs = Math.floor(state.elapsed / 1000);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  ctx.fillStyle = "rgba(16,11,9,0.86)";
  rr(ctx, 1152, 16, 110, 54, 12); ctx.fill();
  ctx.strokeStyle = "rgba(201,162,75,0.55)";
  rr(ctx, 1152, 16, 110, 54, 12); ctx.stroke();
  ctx.fillStyle = P.paper;
  ctx.font = "700 24px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(clock, 1207, 52);

  drawInventory(ctx, state, now);
  drawMessage(ctx, state, now);
  // stalled-room hint: only once the room has gone quiet a while
  if (!state.overlay && now - state.lastProgressAt > 45000 && state.screen === "room") {
    ctx.fillStyle = "rgba(16,11,9,0.85)";
    rr(ctx, 18, 596, 560, 40, 10); ctx.fill();
    ctx.fillStyle = "#bcd8d2";
    ctx.font = "italic 16px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(`Hint: ${currentHint(state)}`, 34, 621);
  }
}

function drawInventory(ctx, state, now) {
  ctx.fillStyle = "rgba(14,10,8,0.92)";
  ctx.fillRect(0, 652, 1280, 100);
  ctx.fillStyle = "rgba(201,162,75,0.8)";
  ctx.fillRect(0, 652, 1280, 2);
  ctx.fillStyle = P.brassBright;
  ctx.font = "700 16px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("INVENTORY", 28, 692);
  ctx.fillStyle = "rgba(239,227,194,0.7)";
  ctx.font = "italic 14px Georgia, serif";
  ctx.fillText(state.selected
    ? `Holding: ${ITEMS[state.selected].name} — click where to use it`
    : "Click an item to hold it · H hint · M mute", 28, 716);
  for (let i = 0; i < 5; i++) {
    const s = inventorySlot(i);
    const item = state.inventory[i];
    ctx.fillStyle = item && state.selected === item ? "#54402a" : "#241b15";
    rr(ctx, s.x, s.y, s.w, s.h, 10); ctx.fill();
    ctx.strokeStyle = item && state.selected === item ? P.brassBright : "rgba(201,162,75,0.45)";
    ctx.lineWidth = item && state.selected === item ? 3 : 1.5;
    rr(ctx, s.x, s.y, s.w, s.h, 10); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, s.x + s.w / 2, s.y + 30);
      ctx.fillStyle = P.paper;
      ctx.font = "600 12.5px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(ITEMS[item].name, s.x + s.w / 2, s.y + 64);
    }
  }
  // lock pips on the right of the bar
  const stages = [
    ["Drawer", state.drawerOpen], ["Shelf", state.shelfOpen],
    ["Clock", state.clockOpen], ["Padlock", state.padlockOpen],
    ["Bolt", state.boltOpen],
  ];
  ctx.textAlign = "left";
  stages.forEach(([name, open], i) => {
    const x = 830 + i * 88;
    ctx.fillStyle = open ? "#7fc97f" : "#6e5a44";
    ctx.beginPath(); ctx.arc(x + 8, 688, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = open ? P.paper : "rgba(239,227,194,0.55)";
    ctx.font = "600 13px Georgia, serif";
    ctx.fillText(name, x + 20, 693);
  });
  ctx.fillStyle = "rgba(239,227,194,0.6)";
  ctx.font = "italic 13px Georgia, serif";
  ctx.fillText(`stage ${progressStage(state) + 1} of 6 · ${state.clicks} clicks`, 830, 722);
}

export function drawItemIcon(ctx, item, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (item === "brassKey" || item === "ironKey") {
    const colour = item === "brassKey" ? P.brassBright : "#aab3bd";
    ctx.strokeStyle = colour;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-12, 0, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(16, 0); ctx.lineTo(16, 9);
    ctx.moveTo(24, 0); ctx.lineTo(24, 12);
    ctx.stroke();
  } else if (item === "note" || item === "codeCard") {
    ctx.fillStyle = P.paper;
    ctx.rotate(-0.08);
    rr(ctx, -18, -14, 36, 28, 3); ctx.fill();
    ctx.strokeStyle = "rgba(43,33,24,0.75)";
    ctx.lineWidth = 2;
    if (item === "codeCard") {
      ctx.strokeRect(-14, -8, 12, 14);
      ctx.strokeRect(2, -8, 12, 14);
      ctx.fillStyle = P.ink;
      ctx.font = "700 11px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("07", -8, 3);
      ctx.fillText("25", 8, 3);
    } else {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(-12, -6 + i * 7); ctx.lineTo(12, -6 + i * 7); ctx.stroke();
      }
    }
  } else if (item === "screwdriver") {
    ctx.strokeStyle = "#aab3bd";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(22, -14); ctx.stroke();
    ctx.fillStyle = P.crimson;
    ctx.save();
    ctx.rotate(Math.PI / 4 + 0.2);
    rr(ctx, -24, -6, 26, 12, 6); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawMessage(ctx, state, now) {
  if (!state.message || now > state.messageUntil) return;
  ctx.font = "italic 19px Georgia, serif";
  const tw = Math.min(ctx.measureText(state.message).width + 44, 1080);
  const x = (1280 - tw) / 2;
  ctx.fillStyle = "rgba(16,11,9,0.92)";
  rr(ctx, x, 596, tw, 44, 12); ctx.fill();
  ctx.strokeStyle = "rgba(201,162,75,0.7)";
  ctx.lineWidth = 1.5;
  rr(ctx, x, 596, tw, 44, 12); ctx.stroke();
  ctx.fillStyle = P.paper;
  ctx.textAlign = "center";
  ctx.fillText(state.message, 640, 625);
}

export function drawOverlay(ctx, state, now, hoverId) {
  if (!state.overlay) return;
  dim(ctx);
  if (state.overlay === "painting") {
    drawPainting(ctx, state, true);
  } else if (state.overlay === "note") {
    panel(ctx, 390, 130, 500, 430);
    ctx.fillStyle = P.paper;
    ctx.save();
    ctx.translate(640, 345);
    ctx.rotate(-0.015);
    rr(ctx, -205, -180, 410, 360, 6); ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.textAlign = "center";
    ctx.font = "italic 700 27px Georgia, serif";
    ctx.fillText("For whoever is locked in —", 0, -118);
    ctx.font = "italic 23px Georgia, serif";
    const lines = [
      "The vault remembers the hour",
      "the shop stopped. Hour, then",
      "minute, on the keypad.",
      "",
      "The painting keeps the shelf's",
      "order, if your eyes are honest.",
      "",
      "Iron for the padlock.",
      "— E. Vane",
    ];
    lines.forEach((line, i) => ctx.fillText(line, 0, -64 + i * 36));
    ctx.restore();
  } else if (state.overlay === "books") {
    panel(ctx, 226, 110, 828, 500);
    ctx.fillStyle = P.brassBright;
    ctx.font = "700 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("The bookshelf — eight spines, no titles", 640, 168);
    ctx.fillStyle = "rgba(239,227,194,0.85)";
    ctx.font = "italic 18px Georgia, serif";
    ctx.fillText(state.paintingSeen
      ? "Press the painting's colours in order. A wrong spine resets the row."
      : "Something in this room must say which spines matter, and in what order.", 640, 196);
    for (const b of overlayButtons(state)) {
      if (!b.id.startsWith("book:")) continue;
      const colour = b.id.slice(5);
      const pressed = ["crimson", "teal", "gold", "violet"]
        .slice(0, state.bookProgress).includes(colour) && !state.shelfOpen;
      const y = b.y + (pressed ? 16 : 0);
      ctx.fillStyle = BOOK_COLOURS[colour];
      rr(ctx, b.x, y, b.w, b.h - (pressed ? 16 : 0), 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(b.x + 6, y + 8, 7, b.h - 32);
      ctx.fillStyle = "rgba(238,209,136,0.9)";
      ctx.fillRect(b.x + 10, y + 34, b.w - 20, 5);
      ctx.fillRect(b.x + 10, y + b.h - 58, b.w - 20, 5);
      ctx.save();
      ctx.translate(b.x + b.w / 2 + 7, y + b.h / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = "rgba(239,227,194,0.92)";
      ctx.font = "700 19px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(colour.toUpperCase(), 0, 0);
      ctx.restore();
      if (hoverId === b.id) {
        ctx.strokeStyle = P.brassBright;
        ctx.lineWidth = 3;
        rr(ctx, b.x - 3, y - 3, b.w + 6, b.h - (pressed ? 16 : 0) + 6, 9); ctx.stroke();
      }
    }
    ctx.fillStyle = P.paper;
    ctx.font = "600 18px Georgia, serif";
    ctx.fillText(state.shelfOpen
      ? "The compartment stands open. The iron key is yours."
      : `Sequence: ${"●".repeat(state.bookProgress)}${"○".repeat(4 - state.bookProgress)}`, 640, 582);
  } else if (state.overlay === "clock") {
    panel(ctx, 392, 56, 496, 620);
    ctx.fillStyle = P.brassBright;
    ctx.font = "700 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("The grandfather clock", 640, 112);
    ctx.fillStyle = "rgba(239,227,194,0.85)";
    ctx.font = "italic 18px Georgia, serif";
    ctx.fillText("Its pendulum is still. Turn the hands to the stopped hour.", 640, 142);
    drawClockFace(ctx, 640, 330, 150, state.clockHour, state.clockMinute);
    ctx.fillStyle = P.paper;
    ctx.font = "700 34px Georgia, serif";
    ctx.fillText(`${state.clockHour}:${String(state.clockMinute).padStart(2, "0")}`, 640, 536);
    if (state.clockOpen) {
      ctx.fillStyle = "#8fe39a";
      ctx.font = "italic 18px Georgia, serif";
      ctx.fillText("It chimed once. The code card is in your inventory.", 640, 566 - 44);
    }
  } else if (state.overlay === "keypad") {
    panel(ctx, 452, 96, 376, 560);
    ctx.fillStyle = P.brassBright;
    ctx.font = "700 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Vault keypad", 640, 152);
    ctx.fillStyle = "rgba(239,227,194,0.85)";
    ctx.font = "italic 17px Georgia, serif";
    ctx.fillText("Four digits: the hour the shop stopped,", 640, 182);
    ctx.fillText("then the minute.", 640, 206);
    ctx.fillStyle = state.boltOpen ? "#17351c" : "#0e2a24";
    rr(ctx, 520, 232, 240, 66, 10); ctx.fill();
    ctx.strokeStyle = "rgba(127,216,196,0.6)";
    ctx.lineWidth = 2;
    rr(ctx, 520, 232, 240, 66, 10); ctx.stroke();
    ctx.fillStyle = state.boltOpen ? "#8fe39a" : "#7fd8c4";
    ctx.font = "700 44px monospace";
    ctx.fillText(state.boltOpen ? "OPEN" : state.keypadEntry.padEnd(4, "·"), 640, 279);
  }
  for (const b of overlayButtons(state)) {
    if (b.id.startsWith("book:")) continue;
    button(ctx, b, hoverId);
  }
  drawMessage(ctx, state, now);
}

export function drawTitle(ctx, state, now) {
  ctx.fillStyle = "rgba(10,7,6,0.55)";
  ctx.fillRect(0, 0, 1280, 752);
  panel(ctx, 300, 128, 680, 430);
  ctx.textAlign = "center";
  ctx.fillStyle = P.brass;
  ctx.font = "600 19px Georgia, serif";
  ctx.fillText("· E. VANE · CLOCKS · EST. 1894 ·", 640, 196);
  ctx.fillStyle = P.paper;
  ctx.font = "700 58px Georgia, serif";
  ctx.fillText("The Clockmaker's", 640, 268);
  ctx.fillText("Vault", 640, 332);
  ctx.fillStyle = "rgba(239,227,194,0.88)";
  ctx.font = "italic 20px Georgia, serif";
  ctx.fillText("You woke on the shop floor. The vault door is shut,", 640, 388);
  ctx.fillText("the clock has stopped, and the painting is watching.", 640, 418);
  ctx.font = "600 18px Georgia, serif";
  ctx.fillStyle = "#bcd8d2";
  ctx.fillText("Click to examine · hold items from your inventory · three locks, one room", 640, 462);
  const pulse = 0.75 + Math.sin(now / 320) * 0.25;
  ctx.fillStyle = `rgba(238,209,136,${pulse})`;
  ctx.font = "700 26px Georgia, serif";
  ctx.fillText("— click to begin —", 640, 522);
}

export function drawEscaped(ctx, state, now) {
  const g = ctx.createLinearGradient(0, 0, 0, 752);
  g.addColorStop(0, "#2c3d5c");
  g.addColorStop(0.55, "#7a5a6e");
  g.addColorStop(0.8, "#e8a34e");
  g.addColorStop(1, "#f2c063");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 752);
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath(); ctx.arc(640, 560, 74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#241c2c";
  ctx.beginPath();
  ctx.moveTo(0, 752);
  ctx.lineTo(0, 560); ctx.lineTo(180, 470); ctx.lineTo(340, 560);
  ctx.lineTo(520, 452); ctx.lineTo(700, 566); ctx.lineTo(920, 466);
  ctx.lineTo(1100, 560); ctx.lineTo(1280, 500); ctx.lineTo(1280, 752);
  ctx.fill();
  ctx.fillStyle = "rgba(255,205,110,0.95)";
  for (let i = 0; i < 26; i++) {
    ctx.fillRect(40 + ((i * 173) % 1180), 560 + ((i * 67) % 150), 9, 12);
  }
  // the open door, silhouetted
  ctx.fillStyle = "#171016";
  ctx.fillRect(566, 300, 148, 300);
  ctx.fillStyle = "#f2c063";
  ctx.fillRect(582, 316, 116, 284);
  ctx.fillStyle = "#241c2c";
  ctx.beginPath();
  ctx.moveTo(582, 600); ctx.lineTo(698, 600); ctx.lineTo(698, 430); ctx.lineTo(640, 380); ctx.lineTo(582, 430);
  ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff7e0";
  ctx.font = "700 64px Georgia, serif";
  ctx.fillText("You escaped.", 640, 150);
  const secs = Math.floor(state.elapsed / 1000);
  ctx.font = "italic 24px Georgia, serif";
  ctx.fillText(
    `Out in ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")} with ${state.clicks} clicks — ` +
    "the clock chimes behind you, keeping time again.", 640, 200);
  ctx.font = "600 19px Georgia, serif";
  ctx.fillStyle = "rgba(255,247,224,0.85)";
  ctx.fillText("Press R to play again", 640, 244);
}
