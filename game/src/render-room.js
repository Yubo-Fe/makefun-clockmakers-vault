// Drawing the room itself: one frame, everything the judge should see —
// bookshelf, grandfather clock with its dial, the painting clue, desk with
// its locked drawer, barred window, and the vault door with keypad and
// padlock. All procedural canvas, lamplight over plum-and-teal unease.

import { BOOK_COLOURS, HOTSPOTS, PALETTE as P, SHELF_BOOKS } from "./config.js";

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

export function drawRoom(ctx, state, now, hover) {
  drawWalls(ctx);
  drawWindow(ctx, now);
  drawBookshelf(ctx, state);
  drawClock(ctx, state, now);
  drawPainting(ctx, state, false);
  drawDesk(ctx, state, now);
  drawPlant(ctx);
  drawDoor(ctx, state, now);
  drawKeypadOnWall(ctx, state);
  drawRug(ctx, state);
  drawLampGlow(ctx, now);
  drawVignette(ctx);
  if (hover && HOTSPOTS[hover]) drawHover(ctx, HOTSPOTS[hover], now);
  if (state.flash && now < state.flash.until && HOTSPOTS[state.flash.id]) {
    drawHover(ctx, HOTSPOTS[state.flash.id], now, true);
  }
}

function drawWalls(ctx) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 620, [[0, P.wallTop], [1, P.wallBottom]]);
  ctx.fillRect(0, 0, 1280, 624);
  // damask diamonds, faint
  ctx.fillStyle = "rgba(255,220,170,0.045)";
  for (let y = 36; y < 470; y += 56) {
    for (let x = 30 + ((y / 56) % 2) * 28; x < 1280; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, y - 13); ctx.lineTo(x + 10, y); ctx.lineTo(x, y + 13); ctx.lineTo(x - 10, y);
      ctx.fill();
    }
  }
  // wainscot
  ctx.fillStyle = P.wainscot;
  ctx.fillRect(0, 470, 1280, 154);
  ctx.fillStyle = "#171016";
  ctx.fillRect(0, 464, 1280, 8);
  ctx.strokeStyle = "rgba(220,180,120,0.14)";
  ctx.lineWidth = 2;
  for (let x = 24; x < 1280; x += 128) ctx.strokeRect(x, 492, 104, 108);
  // floorboards in perspective
  ctx.fillStyle = grad(ctx, 0, 624, 0, 752, [[0, P.floorFar], [1, P.floorNear]]);
  ctx.fillRect(0, 624, 1280, 128);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const xTop = i * 110 - 20;
    ctx.beginPath(); ctx.moveTo(xTop, 624); ctx.lineTo(xTop + (xTop - 640) * 0.35, 752); ctx.stroke();
  }
  for (const y of [648, 682, 720]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(0, 618, 1280, 8);
}

function drawWindow(ctx, now) {
  const { x, y, w, h } = HOTSPOTS.window;
  ctx.fillStyle = P.shadow;
  rr(ctx, x + 8, y + 10, w, h, 6); ctx.fill();
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, "#1c2b45"], [0.7, "#2c3d5c"], [1, "#40506b"]]);
  rr(ctx, x, y, w, h, 6); ctx.fill();
  // moon and rooftops
  ctx.fillStyle = "#e8e4cf";
  ctx.beginPath(); ctx.arc(x + w - 38, y + 42, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#24344e";
  ctx.beginPath(); ctx.arc(x + w - 47, y + 37, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#141d2e";
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h - 46); ctx.lineTo(x + 34, y + h - 72); ctx.lineTo(x + 66, y + h - 46);
  ctx.lineTo(x + 104, y + h - 84); ctx.lineTo(x + w, y + h - 52); ctx.lineTo(x + w, y + h);
  ctx.fill();
  ctx.fillStyle = "rgba(255,205,110,0.9)";
  for (const [wx, wy] of [[22, -38], [52, -30], [112, -44], [128, -28]]) {
    ctx.fillRect(x + wx, y + h + wy, 7, 9);
  }
  // bars
  ctx.fillStyle = "#101216";
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 14 + i * 32, y, 6, h);
  ctx.fillRect(x, y + h / 2 - 3, w, 6);
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 10;
  rr(ctx, x, y, w, h, 6); ctx.stroke();
  // rain sheen
  ctx.strokeStyle = "rgba(190,210,240,0.16)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) {
    const rx = x + 16 + ((i * 37 + now / 14) % (w - 24));
    const ry = y + 12 + ((i * 53 + now / 7) % (h - 40));
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 15); ctx.stroke();
  }
}

function drawBookshelf(ctx, state) {
  const x = 84, y = 132, w = 232, h = 492;
  ctx.fillStyle = P.shadow;
  rr(ctx, x + 10, y + 12, w, h, 8); ctx.fill();
  ctx.fillStyle = grad(ctx, x, y, x + w, y, [[0, P.woodDark], [0.5, P.wood], [1, P.woodDark]]);
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = "#2b1a10";
  ctx.fillRect(x + 16, y + 18, w - 32, h - 36);
  // three shelves of books; the middle shelf holds the eight spines
  drawBookRow(ctx, x + 26, y + 44, w - 52, 96, ["navy", "rust", "green", "plum", "teal", "gold"], 7);
  const shelfY = y + 196;
  const bw = (w - 52) / SHELF_BOOKS.length;
  SHELF_BOOKS.forEach((colour, i) => {
    const pressed = state.bookProgress > 0 &&
      ["crimson", "teal", "gold", "violet"].slice(0, state.bookProgress).includes(colour) &&
      !state.shelfOpen;
    const sunk = pressed ? 10 : 0;
    drawSpine(ctx, x + 26 + i * bw, shelfY + sunk, bw - 3, 118 - sunk, BOOK_COLOURS[colour]);
  });
  if (state.shelfOpen) {
    ctx.fillStyle = "#120b06";
    ctx.fillRect(x + 26, shelfY + 122, w - 52, 44);
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 26, shelfY + 122, w - 52, 44);
    ctx.fillStyle = P.brassBright;
    ctx.font = "600 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("secret compartment — empty", x + w / 2, shelfY + 149);
  }
  drawBookRow(ctx, x + 26, y + 392, w - 52, 92, ["violet", "green", "crimson", "navy", "gold", "rust", "teal"], 3);
  ctx.fillStyle = P.woodLight;
  for (const sy of [y + 146, y + 322, y + 492]) ctx.fillRect(x + 12, sy, w - 24, 10);
  ctx.fillStyle = P.brass;
  ctx.font = "600 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("· HOROLOGY ·", x + w / 2, y + 36);
}

function drawBookRow(ctx, x, y, w, h, colours, seed) {
  const bw = w / colours.length;
  colours.forEach((colour, i) => {
    const lean = ((i * seed) % 5) - 2;
    drawSpine(ctx, x + i * bw, y + Math.abs(lean), bw - 4, h - Math.abs(lean), BOOK_COLOURS[colour]);
  });
}

function drawSpine(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  rr(ctx, x, y, w, h, 3); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(x + 2, y + 4, 3, h - 8);
  ctx.fillStyle = "rgba(238,209,136,0.85)";
  ctx.fillRect(x + 3, y + 12, w - 6, 3);
  ctx.fillRect(x + 3, y + h - 16, w - 6, 3);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(x + w - 4, y + 3, 3, h - 6);
}

export function drawClockFace(ctx, cx, cy, r, hour, minute) {
  ctx.fillStyle = P.paper;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = Math.max(3, r * 0.07);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = P.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.font = `700 ${Math.round(r * 0.24)}px Georgia, serif`;
    ctx.fillText(String(n), cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78);
  }
  for (let m = 0; m < 60; m += 5) {
    const a = (m / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = "rgba(43,33,24,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9);
    ctx.lineTo(cx + Math.cos(a) * r * 0.96, cy + Math.sin(a) * r * 0.96);
    ctx.stroke();
  }
  const hourA = (((hour % 12) + minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#1d150e";
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(4, r * 0.09);
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * r * 0.52, cy + Math.sin(hourA) * r * 0.52); ctx.stroke();
  ctx.lineWidth = Math.max(3, r * 0.055);
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minA) * r * 0.8, cy + Math.sin(minA) * r * 0.8); ctx.stroke();
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.09, 0, Math.PI * 2); ctx.fill();
  ctx.textBaseline = "alphabetic";
}

function drawClock(ctx, state, now) {
  const x = 344, y = 96, w = 134, h = 528;
  ctx.fillStyle = P.shadow;
  rr(ctx, x + 10, y + 12, w, h, 10); ctx.fill();
  ctx.fillStyle = grad(ctx, x, y, x + w, y, [[0, "#3c2413"], [0.5, "#5d3a1e"], [1, "#3c2413"]]);
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 66, 62, Math.PI, 0);
  ctx.fill();
  drawClockFace(ctx, x + w / 2, y + 78, 52, state.clockHour, state.clockMinute);
  // glass trunk with pendulum
  ctx.fillStyle = "rgba(16,12,10,0.85)";
  rr(ctx, x + 22, y + 168, w - 44, 300, 8); ctx.fill();
  ctx.strokeStyle = "rgba(238,209,136,0.35)";
  ctx.lineWidth = 2;
  rr(ctx, x + 22, y + 168, w - 44, 300, 8); ctx.stroke();
  const swing = state.clockOpen ? Math.sin(now / 620) * 0.32 : 0.22;
  const px = x + w / 2 + Math.sin(swing) * 150;
  const py = y + 188 + Math.cos(swing) * 150;
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 188); ctx.lineTo(px, py); ctx.stroke();
  ctx.fillStyle = grad(ctx, px - 24, py - 24, px + 24, py + 24, [[0, P.brassBright], [1, P.brass]]);
  ctx.beginPath(); ctx.arc(px, py, 24, 0, Math.PI * 2); ctx.fill();
  // weights
  ctx.fillStyle = "#8a6a2f";
  rr(ctx, x + 34, y + 250, 14, 92, 6); ctx.fill();
  rr(ctx, x + w - 48, y + 282, 14, 92, 6); ctx.fill();
  if (state.clockOpen) {
    ctx.fillStyle = "#120b06";
    rr(ctx, x + 26, y + 478, w - 52, 34, 5); ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.strokeRect(x + 26, y + 478, w - 52, 34);
    ctx.fillStyle = P.brassBright;
    ctx.font = "600 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("panel open", x + w / 2, y + 499);
  } else {
    ctx.fillStyle = P.brass;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 495, 7, 0, Math.PI * 2); ctx.fill();
  }
}

// The painting: the shop at dusk, its little shelf carrying four coloured
// spines in order — the clue hidden in plain sight. Also drawn large in
// the overlay, where the spines and the stopped clock can be read.
export function drawPainting(ctx, state, large) {
  const box = large ? { x: 340, y: 66, w: 600, h: 452 } : HOTSPOTS.painting;
  const { x, y, w, h } = box;
  ctx.fillStyle = P.shadow;
  rr(ctx, x + 8, y + 10, w, h, 6); ctx.fill();
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, "#7a5a2e"], [0.5, "#a37c3c"], [1, "#6e5027"]]);
  rr(ctx, x, y, w, h, 6); ctx.fill();
  const ix = x + w * 0.045, iy = y + h * 0.055, iw = w * 0.91, ih = h * 0.89;
  ctx.fillStyle = grad(ctx, ix, iy, ix, iy + ih, [[0, "#2e3d55"], [0.55, "#5a4a5e"], [1, "#8a5a44"]]);
  ctx.fillRect(ix, iy, iw, ih);
  // dusk sun and rooftops
  ctx.fillStyle = "#e8a34e";
  ctx.beginPath(); ctx.arc(ix + iw * 0.78, iy + ih * 0.34, iw * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#241c2c";
  ctx.beginPath();
  ctx.moveTo(ix, iy + ih);
  ctx.lineTo(ix, iy + ih * 0.62); ctx.lineTo(ix + iw * 0.2, iy + ih * 0.48);
  ctx.lineTo(ix + iw * 0.42, iy + ih * 0.62); ctx.lineTo(ix + iw * 0.66, iy + ih * 0.44);
  ctx.lineTo(ix + iw, iy + ih * 0.6); ctx.lineTo(ix + iw, iy + ih);
  ctx.fill();
  // the shop window, warm
  const sx = ix + iw * 0.24, sy = iy + ih * 0.46, sw = iw * 0.52, sh = ih * 0.5;
  ctx.fillStyle = "#f2c063";
  ctx.fillRect(sx, sy, sw, sh);
  ctx.strokeStyle = "#241c2c";
  ctx.lineWidth = Math.max(3, w * 0.008);
  ctx.strokeRect(sx, sy, sw, sh);
  ctx.beginPath();
  ctx.moveTo(sx + sw / 2, sy); ctx.lineTo(sx + sw / 2, sy + sh);
  ctx.moveTo(sx, sy + sh * 0.42); ctx.lineTo(sx + sw, sy + sh * 0.42);
  ctx.stroke();
  // inside the window: the little shelf with four coloured spines
  const order = ["crimson", "teal", "gold", "violet"];
  const bw = sw * 0.11;
  order.forEach((colour, i) => {
    drawSpine(ctx, sx + sw * 0.1 + i * (bw + sw * 0.035), sy + sh * 0.14, bw, sh * 0.26, BOOK_COLOURS[colour]);
  });
  // and a wall clock stopped at 7:25
  drawClockFace(ctx, sx + sw * 0.8, sy + sh * 0.27, sw * 0.13, 7, 25);
  // hanging sign
  ctx.fillStyle = "#1d150e";
  ctx.fillRect(ix + iw * 0.06, iy + ih * 0.1, iw * 0.3, ih * 0.1);
  ctx.fillStyle = P.brassBright;
  ctx.font = `700 ${Math.round(h * 0.052)}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.fillText("E. VANE · CLOCKS", ix + iw * 0.21, iy + ih * 0.168);
  if (large) {
    ctx.fillStyle = "rgba(20,14,10,0.88)";
    rr(ctx, x + 70, y + h + 14, w - 140, 44, 8); ctx.fill();
    ctx.fillStyle = P.paper;
    ctx.font = "italic 19px Georgia, serif";
    ctx.fillText("In the window: four spines — crimson, teal, gold, violet. The clock reads 7:25.", x + w / 2, y + h + 42);
  }
}

function drawDesk(ctx, state, now) {
  const x = 462, y = 404, w = 348, h = 220;
  ctx.fillStyle = P.shadow;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 16, w * 0.52, 18, 0, 0, Math.PI * 2); ctx.fill();
  // legs and body
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x + 14, y + 120, 26, 104);
  ctx.fillRect(x + w - 40, y + 120, 26, 104);
  ctx.fillStyle = grad(ctx, x, y + 40, x, y + 150, [[0, P.wood], [1, P.woodDark]]);
  rr(ctx, x, y + 38, w, 112, 8); ctx.fill();
  // drawer front (lock 1)
  const d = HOTSPOTS.drawer;
  ctx.fillStyle = state.drawerOpen ? "#2b1a10" : grad(ctx, d.x, d.y, d.x, d.y + d.h, [[0, "#7c5230"], [1, "#5d3a1e"]]);
  rr(ctx, d.x, d.y, d.w, d.h, 6); ctx.fill();
  ctx.strokeStyle = "rgba(238,209,136,0.5)";
  ctx.lineWidth = 2;
  rr(ctx, d.x + 8, d.y + 8, d.w - 16, d.h - 16, 5); ctx.stroke();
  if (state.drawerOpen) {
    ctx.fillStyle = P.paper;
    ctx.save();
    ctx.translate(d.x + 62, d.y + 20);
    ctx.rotate(-0.06);
    ctx.fillRect(0, 0, 92, 40);
    ctx.restore();
    ctx.strokeStyle = P.iron;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(d.x + 180, d.y + 44); ctx.lineTo(d.x + 226, d.y + 30); ctx.stroke();
    ctx.fillStyle = P.crimson;
    rr(ctx, d.x + 164, d.y + 36, 26, 13, 5); ctx.fill();
  } else {
    // brass keyhole escutcheon
    ctx.fillStyle = P.brass;
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + d.h / 2, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1d150e";
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + d.h / 2 - 4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(d.x + d.w / 2 - 3, d.y + d.h / 2 - 2, 6, 12);
  }
  // desktop
  ctx.fillStyle = grad(ctx, x, y, x, y + 44, [[0, "#8a5f36"], [1, "#6b4527"]]);
  rr(ctx, x - 12, y, w + 24, 44, 8); ctx.fill();
  // papers, gears, a loupe
  ctx.fillStyle = P.paper;
  ctx.save(); ctx.translate(x + 44, y + 8); ctx.rotate(-0.05); ctx.fillRect(0, 0, 104, 30); ctx.restore();
  ctx.strokeStyle = "rgba(43,33,24,0.6)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x + 54, y + 16 + i * 8); ctx.lineTo(x + 132, y + 14 + i * 8); ctx.stroke();
  }
  drawGear(ctx, x + 196, y + 22, 17, now / 2400);
  drawGear(ctx, x + 232, y + 27, 12, -now / 1800);
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 286, y + 20, 14, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 296, y + 30); ctx.lineTo(x + 316, y + 42); ctx.stroke();
  // oil lamp
  const lx = HOTSPOTS.lamp.x + 33, ly = HOTSPOTS.lamp.y;
  ctx.fillStyle = "#3a2c1c";
  ctx.beginPath(); ctx.ellipse(lx, ly + 92, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(lx - 5, ly + 58, 10, 34);
  const flicker = 1 + Math.sin(now / 90) * 0.06 + Math.sin(now / 37) * 0.04;
  ctx.fillStyle = "rgba(255,214,130,0.9)";
  ctx.beginPath();
  ctx.ellipse(lx, ly + 38, 13 * flicker, 26 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath(); ctx.ellipse(lx, ly + 44, 6, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(240,220,180,0.5)";
  ctx.lineWidth = 2;
  rr(ctx, lx - 17, ly + 8, 34, 56, 12); ctx.stroke();
}

function drawGear(ctx, cx, cy, r, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = P.brass;
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-3, -r - 4, 6, 9);
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5d3a1e";
  ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPlant(ctx) {
  const x = 876, y = 560;
  ctx.fillStyle = P.shadow;
  ctx.beginPath(); ctx.ellipse(x, y + 66, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#33503a";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.24;
    const len = 96 + ((i * 37) % 44);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.8,
      x + Math.cos(a) * len, y + Math.sin(a) * len + 34);
    ctx.stroke();
  }
  ctx.fillStyle = grad(ctx, x - 40, y, x + 40, y, [[0, "#7a4436"], [0.5, "#9e5a44"], [1, "#6e3a2e"]]);
  ctx.beginPath();
  ctx.moveTo(x - 42, y); ctx.lineTo(x + 42, y); ctx.lineTo(x + 30, y + 64); ctx.lineTo(x - 30, y + 64);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a4f3c";
  rr(ctx, x - 47, y - 12, 94, 18, 5); ctx.fill();
}

function drawDoor(ctx, state, now) {
  const { x, y, w, h } = HOTSPOTS.door;
  const shake = now < state.shake ? Math.sin(now / 24) * 3 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  ctx.fillStyle = P.shadow;
  rr(ctx, x + 10, y + 12, w, h, 10); ctx.fill();
  // stone frame
  ctx.fillStyle = grad(ctx, x - 16, y, x + w + 16, y, [[0, "#3c3a42"], [0.5, "#55525e"], [1, "#33313a"]]);
  rr(ctx, x - 16, y - 16, w + 32, h + 16, 12); ctx.fill();
  // riveted iron door
  ctx.fillStyle = grad(ctx, x, y, x + w, y, [[0, "#2e4a4a"], [0.45, "#3d5f5c"], [1, "#27403f"]]);
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.lineWidth = 3;
  rr(ctx, x + 18, y + 22, w - 36, 190, 8); ctx.stroke();
  rr(ctx, x + 18, y + 300, w - 36, 190, 8); ctx.stroke();
  ctx.fillStyle = "#1d2c2c";
  for (let i = 0; i < 7; i++) {
    for (const rx of [x + 12, x + w - 12]) {
      ctx.beginPath(); ctx.arc(rx, y + 30 + i * 78, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // wheel handle
  const hx = x + w / 2, hy = y + 252;
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(hx, hy, 42, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 7;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + (state.boltOpen ? 0.7 : 0.15);
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + Math.cos(a) * 42, hy + Math.sin(a) * 42);
    ctx.stroke();
  }
  ctx.fillStyle = P.brassBright;
  ctx.beginPath(); ctx.arc(hx, hy, 12, 0, Math.PI * 2); ctx.fill();
  // hasp and padlock (lock 2)
  const p = HOTSPOTS.padlock;
  ctx.fillStyle = "#3d454f";
  rr(ctx, p.x + 8, p.y - 30, p.w - 16, 34, 5); ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y - 13, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = state.padlockOpen ? "#9aa3ad" : P.iron;
  ctx.lineWidth = 9;
  ctx.beginPath();
  if (state.padlockOpen) ctx.arc(p.x + p.w / 2 + 16, p.y + 6, 19, Math.PI * 0.95, Math.PI * 2.05);
  else ctx.arc(p.x + p.w / 2, p.y + 8, 19, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = grad(ctx, p.x, p.y, p.x, p.y + p.h, [[0, "#7d858f"], [1, "#454c55"]]);
  rr(ctx, p.x, p.y + 6, p.w, p.h - 6, 8); ctx.fill();
  ctx.fillStyle = "#14181d";
  ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + 38, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(p.x + p.w / 2 - 3.5, p.y + 40, 7, 15);
  // bolt indicator
  ctx.fillStyle = state.boltOpen ? "#7fc97f" : "#c9554d";
  ctx.beginPath(); ctx.arc(x + w - 34, y + 44, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(240,230,205,0.85)";
  ctx.font = "600 13px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText(state.boltOpen ? "BOLT OPEN" : "BOLT SHUT", x + w - 48, y + 49);
  ctx.restore();
}

function drawKeypadOnWall(ctx, state) {
  const k = HOTSPOTS.keypad;
  ctx.fillStyle = P.shadow;
  rr(ctx, k.x + 5, k.y + 6, k.w, k.h, 6); ctx.fill();
  ctx.fillStyle = "#22262c";
  rr(ctx, k.x, k.y, k.w, k.h, 6); ctx.fill();
  ctx.strokeStyle = "rgba(238,209,136,0.55)";
  ctx.lineWidth = 2;
  rr(ctx, k.x, k.y, k.w, k.h, 6); ctx.stroke();
  ctx.fillStyle = state.boltOpen ? "#17351c" : "#0e2a24";
  ctx.fillRect(k.x + 6, k.y + 7, k.w - 12, 16);
  ctx.fillStyle = state.boltOpen ? "#8fe39a" : "#7fd8c4";
  ctx.font = "700 13px monospace";
  ctx.textAlign = "center";
  ctx.fillText(state.boltOpen ? "OPEN" : (state.keypadEntry.padEnd(4, "·")), k.x + k.w / 2, k.y + 20);
  ctx.fillStyle = "#3d454f";
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      rr(ctx, k.x + 6 + c * 12, k.y + 30 + r * 16, 9, 12, 2);
      ctx.fill();
    }
  }
}

function drawRug(ctx, state) {
  const r = HOTSPOTS.rug;
  ctx.save();
  ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
  ctx.scale(1, 0.24);
  ctx.fillStyle = "#5e2f3a";
  ctx.beginPath(); ctx.arc(0, 0, r.w / 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a24b";
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, r.w / 2 - 16, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#2e7d78";
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(0, 0, r.w / 2 - 44, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(238,209,136,0.6)";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, r.w / 2 - 78, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  if (state.rugLifted) {
    // the lifted corner, floorboards beneath
    ctx.fillStyle = "#2e2015";
    ctx.beginPath();
    ctx.moveTo(r.x + 26, r.y + r.h - 8);
    ctx.lineTo(r.x + 150, r.y + r.h - 30);
    ctx.lineTo(r.x + 96, r.y + r.h + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#7a3a46";
    ctx.beginPath();
    ctx.moveTo(r.x + 26, r.y + r.h - 8);
    ctx.lineTo(r.x + 150, r.y + r.h - 30);
    ctx.lineTo(r.x + 128, r.y + r.h - 52);
    ctx.closePath(); ctx.fill();
  }
}

function drawLampGlow(ctx, now) {
  const flicker = 1 + Math.sin(now / 110) * 0.03;
  const g = ctx.createRadialGradient(775, 372, 10, 775, 372, 430 * flicker);
  g.addColorStop(0, P.lampGlow);
  g.addColorStop(0.45, "rgba(255,180,90,0.16)");
  g.addColorStop(1, "rgba(255,180,90,0)");
  ctx.fillStyle = g;
  ctx.fillRect(300, 0, 980, 752);
  const moon = ctx.createRadialGradient(887, 200, 8, 887, 200, 300);
  moon.addColorStop(0, "rgba(150,180,230,0.20)");
  moon.addColorStop(1, "rgba(150,180,230,0)");
  ctx.fillStyle = moon;
  ctx.fillRect(560, 0, 660, 560);
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(640, 360, 380, 640, 380, 860);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.52)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 752);
}

function drawHover(ctx, box, now, strong = false) {
  const pulse = 0.55 + Math.sin(now / 220) * 0.25;
  ctx.strokeStyle = strong ? `rgba(238,209,136,${pulse + 0.3})` : `rgba(238,209,136,${pulse})`;
  ctx.lineWidth = strong ? 4 : 3;
  rr(ctx, box.x - 5, box.y - 5, box.w + 10, box.h + 10, 12);
  ctx.stroke();
  if (box.label && !strong) {
    ctx.font = "600 16px Georgia, serif";
    const tw = ctx.measureText(box.label).width + 26;
    const lx = Math.min(Math.max(box.x + box.w / 2 - tw / 2, 10), 1280 - tw - 10);
    const ly = Math.max(box.y - 44, 12);
    ctx.fillStyle = "rgba(18,12,9,0.9)";
    rr(ctx, lx, ly, tw, 30, 8); ctx.fill();
    ctx.strokeStyle = "rgba(201,162,75,0.7)";
    ctx.lineWidth = 1.5;
    rr(ctx, lx, ly, tw, 30, 8); ctx.stroke();
    ctx.fillStyle = P.paper;
    ctx.textAlign = "center";
    ctx.fillText(box.label, lx + tw / 2, ly + 20);
  }
}
