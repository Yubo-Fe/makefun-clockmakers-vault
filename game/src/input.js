// Pointer and keyboard: hotspot hit-testing in room order (small, specific
// targets first), inventory selection, and overlay buttons.

import { HOTSPOTS } from "./config.js";
import { inventorySlot, overlayButtons } from "./render-ui.js";
import {
  clickDoor, clickDrawer, clickPadlock, clickRug, has, keypadPress,
  pressBook, readNote, say, turnClock, viewPainting,
} from "./state.js";
import { sfx } from "./audio.js";

// Specific targets before the big surfaces they sit on.
const ORDER = ["keypad", "padlock", "drawer", "painting", "clock",
  "books", "lamp", "window", "plant", "deskTop", "rug", "door"];

export function hotspotAt(x, y) {
  for (const id of ORDER) {
    const b = HOTSPOTS[id];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return id;
  }
  return null;
}

export function buttonAt(state, x, y) {
  for (const b of overlayButtons(state)) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

function soundFor(result) {
  if (result === "unlock") sfx.unlock();
  else if (result === "pickup") sfx.pickup();
  else if (result === "locked") sfx.locked();
  else if (result === "escape") sfx.escape();
  else sfx.click();
}

export function handleClick(state, x, y, now) {
  state.clicks += 1;
  if (state.screen === "title") {
    state.screen = "room";
    state.startedAt = now;
    state.lastProgressAt = now;
    say(state, "Locked in. Three locks between you and the street — start by looking.", now, 5);
    sfx.click();
    return;
  }
  if (state.screen === "escaped") return;

  if (state.overlay) {
    const id = buttonAt(state, x, y);
    if (!id) return;
    if (id === "close") {
      state.overlay = null;
      sfx.click();
    } else if (id.startsWith("key:")) {
      const digit = id.slice(4);
      if (digit === "⌫") {
        state.keypadEntry = state.keypadEntry.slice(0, -1);
        sfx.click();
      } else {
        const result = keypadPress(state, digit, now);
        if (result === "unlock") { sfx.chime(); state.overlay = null; }
        else if (result === "locked") sfx.buzz();
        else sfx.tick();
      }
    } else if (id.startsWith("clock:")) {
      const result = turnClock(state, Number(id.slice(6)), now);
      if (result === "unlock") sfx.chime();
      else sfx.tick();
    } else if (id.startsWith("book:")) {
      soundFor(pressBook(state, id.slice(5), now));
    }
    return;
  }

  // inventory selection
  for (let i = 0; i < state.inventory.length; i++) {
    const s = inventorySlot(i);
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
      const item = state.inventory[i];
      if (item === "note") { readNote(state, now); sfx.click(); return; }
      if (item === "codeCard") {
        say(state, "The code card: two boxes — hour 07, minute 25.", now);
        sfx.click();
        return;
      }
      state.selected = state.selected === item ? null : item;
      sfx.click();
      return;
    }
  }
  if (y > 652) return;

  const id = hotspotAt(x, y);
  if (!id) {
    say(state, "Nothing there but lamplight and dust.", now, 2.4);
    return;
  }
  switch (id) {
    case "rug": soundFor(clickRug(state, now)); break;
    case "drawer": soundFor(clickDrawer(state, now)); break;
    case "painting": viewPainting(state, now); sfx.click(); break;
    case "books": state.overlay = "books"; sfx.click(); break;
    case "clock": state.overlay = "clock"; sfx.click(); break;
    case "keypad":
      if (state.boltOpen) say(state, "The keypad glows OPEN. The bolt is yours.", now);
      else state.overlay = "keypad";
      sfx.click();
      break;
    case "padlock": soundFor(clickPadlock(state, now)); break;
    case "door": soundFor(clickDoor(state, now)); break;
    case "deskTop":
      say(state, state.drawerOpen
        ? "Gears, a loupe, cold tea. The drawer below gave up its secrets."
        : "Gears, a loupe, cold tea — and a locked drawer below.", now);
      sfx.click();
      break;
    case "lamp":
      say(state, "The oil lamp burns steady. Someone trimmed this wick recently.", now);
      sfx.click();
      break;
    case "window":
      say(state, "Bars, rain, and a street that cannot hear you. The door, then.", now);
      sfx.click();
      break;
    case "plant":
      say(state, has(state, "screwdriver")
        ? "The fern is innocent. You checked twice."
        : "A dusty fern, innocent of everything.", now);
      sfx.click();
      break;
    default: sfx.click();
  }
}
