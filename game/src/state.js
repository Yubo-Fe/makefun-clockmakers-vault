// Game state and the puzzle chain. Every lock opens only when the clue
// that answers it has been found, so the room teaches its own order.

import { BOOK_ORDER, DOOR_CODE, HINTS, STOPPED_HOUR, STOPPED_MINUTE } from "./config.js";

export function newGame() {
  return {
    screen: "title",            // title | room | escaped
    overlay: null,              // null | painting | note | keypad | clock | books
    inventory: [],              // item ids, in the order found
    selected: null,             // item id held in hand
    message: "",
    messageUntil: 0,
    startedAt: 0,
    elapsed: 0,
    clicks: 0,
    hintStage: 0,
    lastProgressAt: 0,
    // puzzle flags, in chain order
    rugLifted: false,
    drawerOpen: false,
    noteRead: false,
    paintingSeen: false,
    bookProgress: 0,            // how many of BOOK_ORDER pressed in a row
    shelfOpen: false,
    clockHour: 12,
    clockMinute: 0,
    clockOpen: false,
    padlockOpen: false,
    keypadEntry: "",
    boltOpen: false,
    escapedAt: 0,
    shake: 0,
    flash: null,                // {id, until} hotspot pulse after a find
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item, now) {
  if (!has(state, item)) state.inventory.push(item);
  state.lastProgressAt = now;
}

export function say(state, text, now, seconds = 4.2) {
  state.message = text;
  state.messageUntil = now + seconds * 1000;
}

// How far along the chain the player is; drives the stalled-room hint.
export function progressStage(state) {
  if (state.padlockOpen || state.boltOpen) return 5;
  if (state.clockOpen) return 5;
  if (state.shelfOpen) return 4;
  if (state.paintingSeen || state.noteRead) return 3;
  if (state.drawerOpen) return 2;
  if (has(state, "brassKey")) return 1;
  return 0;
}

export function currentHint(state) {
  return HINTS[Math.min(progressStage(state), HINTS.length - 1)];
}

// --- the chain -----------------------------------------------------------

export function clickRug(state, now) {
  if (!state.rugLifted) {
    state.rugLifted = true;
    give(state, "brassKey", now);
    state.flash = { id: "rug", until: now + 900 };
    say(state, "Under the rug: a brass key, still warm from somebody's pocket.", now);
    return "pickup";
  }
  say(state, "Just floorboards and a century of dust now.", now);
  return "look";
}

export function clickDrawer(state, now) {
  if (state.drawerOpen) {
    say(state, "The drawer holds gears, springs and the note you took.", now);
    return "look";
  }
  if (state.selected === "brassKey" || has(state, "brassKey")) {
    state.drawerOpen = true;
    give(state, "note", now);
    give(state, "screwdriver", now);
    state.selected = null;
    state.flash = { id: "drawer", until: now + 900 };
    say(state, "The brass key turns. Inside: a folded note and a screwdriver.", now);
    return "unlock";
  }
  state.shake = now + 350;
  say(state, "Locked. A small brass keyhole, polished by use.", now);
  return "locked";
}

export function readNote(state, now) {
  state.noteRead = true;
  state.overlay = "note";
  state.lastProgressAt = now;
}

export function viewPainting(state, now) {
  state.paintingSeen = true;
  state.overlay = "painting";
  state.lastProgressAt = now;
}

// Press a book spine. The painting shows four colours in order; pressing
// them in that order springs the shelf's secret compartment.
export function pressBook(state, colour, now) {
  if (state.shelfOpen) {
    say(state, "The compartment behind the books stands open and empty.", now);
    return "look";
  }
  if (!state.paintingSeen) {
    say(state, "Eight spines, no titles. Something must say which ones matter.", now);
    return "look";
  }
  if (colour === BOOK_ORDER[state.bookProgress]) {
    state.bookProgress += 1;
    if (state.bookProgress === BOOK_ORDER.length) {
      state.shelfOpen = true;
      give(state, "ironKey", now);
      state.flash = { id: "books", until: now + 900 };
      say(state, "Crimson, teal, gold, violet — a panel clicks. An iron key!", now);
      return "unlock";
    }
    say(state, `The ${colour} book sinks in with a soft click. (${state.bookProgress} of 4)`, now, 2.4);
    return "click";
  }
  state.bookProgress = colour === BOOK_ORDER[0] ? 1 : 0;
  state.shake = now + 300;
  say(state, "The spines spring back. That is not the painting's order.", now, 2.6);
  return "locked";
}

// Turn the clock's hands. Setting the stopped hour chimes the compartment.
export function turnClock(state, deltaMinutes, now) {
  let total = state.clockHour * 60 + state.clockMinute + deltaMinutes;
  total = ((total % 720) + 720) % 720;
  state.clockHour = Math.floor(total / 60) || 12;
  state.clockMinute = total % 60;
  if (!state.clockOpen &&
      state.clockHour === STOPPED_HOUR &&
      state.clockMinute === STOPPED_MINUTE) {
    state.clockOpen = true;
    give(state, "codeCard", now);
    state.flash = { id: "clock", until: now + 900 };
    say(state, "Seven twenty-five. The clock chimes once and a panel opens: a code card.", now, 5);
    return "unlock";
  }
  return "click";
}

export function clickPadlock(state, now) {
  if (state.padlockOpen) {
    say(state, "The padlock hangs open. One lock down.", now);
    return "look";
  }
  if (has(state, "ironKey")) {
    state.padlockOpen = true;
    state.selected = null;
    state.lastProgressAt = now;
    state.flash = { id: "padlock", until: now + 900 };
    say(state, "The iron key grinds, then gives. The padlock falls open.", now);
    return "unlock";
  }
  state.shake = now + 350;
  say(state, "A heavy padlock. It wants a heavy iron key.", now);
  return "locked";
}

export function keypadPress(state, digit, now) {
  if (state.boltOpen) return "look";
  if (digit === "C") {
    state.keypadEntry = "";
    return "click";
  }
  if (state.keypadEntry.length >= 4) return "click";
  state.keypadEntry += digit;
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === DOOR_CODE) {
      state.boltOpen = true;
      state.lastProgressAt = now;
      say(state, "0-7-2-5. Somewhere in the door, a bolt slides home — open.", now, 5);
      return "unlock";
    }
    state.keypadEntry = "";
    state.shake = now + 400;
    say(state, "A flat buzz. The vault does not remember that hour.", now, 3);
    return "locked";
  }
  return "click";
}

export function clickDoor(state, now) {
  if (state.padlockOpen && state.boltOpen) {
    state.screen = "escaped";
    state.escapedAt = now;
    state.overlay = null;
    return "escape";
  }
  const missing = [];
  if (!state.padlockOpen) missing.push("the padlock");
  if (!state.boltOpen) missing.push("the keypad bolt");
  state.shake = now + 350;
  say(state, `The door will not move. Still holding: ${missing.join(" and ")}.`, now);
  return "locked";
}
