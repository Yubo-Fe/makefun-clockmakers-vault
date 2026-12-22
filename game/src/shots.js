// Screenshot poses (?shot=room|painting|keypad|escaped): deterministic
// states of the real game, used to take the entry's screenshots in a
// browser. The cover shows the whole room mid-escape — locks, clue,
// keypad, dial and inventory in one frame.

import { give } from "./state.js";

export function applyShot(state, name, now) {
  state.screen = "room";
  state.startedAt = now - 214000;
  state.elapsed = 214000;
  state.clicks = 37;
  state.lastProgressAt = now;
  // mid-escape: rug lifted, drawer open, shelf sprung, clock chimed
  state.rugLifted = true;
  state.drawerOpen = true;
  state.noteRead = true;
  state.paintingSeen = true;
  state.shelfOpen = true;
  state.clockHour = 7;
  state.clockMinute = 25;
  state.clockOpen = true;
  for (const item of ["brassKey", "note", "screwdriver", "ironKey", "codeCard"]) {
    give(state, item, now);
  }
  state.selected = "ironKey";
  state.message = "Iron key in hand. The padlock next, then 0-7-2-5 on the keypad.";
  state.messageUntil = now + 60000;

  if (name === "painting") {
    state.overlay = "painting";
    state.selected = null;
  } else if (name === "keypad") {
    state.padlockOpen = true;
    state.keypadEntry = "072";
    state.overlay = "keypad";
    state.selected = null;
    state.message = "";
  } else if (name === "books") {
    state.shelfOpen = false;
    state.bookProgress = 2;
    state.inventory = ["brassKey", "note", "screwdriver"];
    state.overlay = "books";
    state.selected = null;
    state.message = "";
  } else if (name === "escaped") {
    state.padlockOpen = true;
    state.boltOpen = true;
    state.screen = "escaped";
    state.elapsed = 342000;
    state.clicks = 58;
  }
  return state;
}
