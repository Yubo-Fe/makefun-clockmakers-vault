// The Clockmaker's Vault: room geometry, palette and puzzle constants.
// One room, one frame: bookshelf and clock on the left wall, the painting
// (the clue in plain sight) centre, desk below it, and the vault door with
// its keypad and padlock on the right. Inventory runs along the bottom.

export const W = 1280;
export const H = 752;

export const PALETTE = {
  wallTop: "#3d2f3a",
  wallBottom: "#2a1f2b",
  wainscot: "#241a20",
  floorNear: "#4a3220",
  floorFar: "#33241a",
  wood: "#6b4527",
  woodDark: "#4c2f1a",
  woodLight: "#8a5f36",
  brass: "#c9a24b",
  brassBright: "#eed188",
  iron: "#565d66",
  paper: "#efe3c2",
  ink: "#2b2118",
  teal: "#2e7d78",
  crimson: "#9e3b47",
  violet: "#6b5b95",
  lampGlow: "rgba(255,196,96,0.55)",
  shadow: "rgba(0,0,0,0.45)",
};

// The chain, in order. Each step answers the one before it:
//   rug -> brass key -> desk drawer (lock 1) -> note + screwdriver
//   painting clue (book colours) -> bookshelf sequence -> iron key
//   clock dial set to the stopped hour -> clock compartment -> code card
//   door: iron key in the padlock (lock 2) + keypad code (lock 3) -> out
export const BOOK_ORDER = ["crimson", "teal", "gold", "violet"];
export const BOOK_COLOURS = {
  crimson: "#9e3b47",
  teal: "#2e7d78",
  gold: "#c9a24b",
  violet: "#6b5b95",
  green: "#4d7c4d",
  navy: "#33506e",
  rust: "#a85b32",
  plum: "#7a4664",
};
// Eight spines on the shelf; four of them are the painting's sequence.
export const SHELF_BOOKS = [
  "navy", "crimson", "green", "teal", "rust", "gold", "plum", "violet",
];

export const STOPPED_HOUR = 7;   // the hour the shop stopped
export const STOPPED_MINUTE = 25;
export const DOOR_CODE = "0725"; // hour then minute, as the note says

export const HOTSPOTS = {
  rug:      { x: 430, y: 600, w: 420, h: 92,  label: "Worn rug" },
  drawer:   { x: 500, y: 470, w: 250, h: 74,  label: "Desk drawer — locked" },
  deskTop:  { x: 470, y: 408, w: 330, h: 58,  label: "Clockmaker's desk" },
  painting: { x: 520, y: 92,  w: 260, h: 196, label: "Painting: the shop at dusk" },
  books:    { x: 92,  y: 150, w: 216, h: 300, label: "Bookshelf" },
  clock:    { x: 352, y: 110, w: 118, h: 300, label: "Grandfather clock" },
  plant:    { x: 830, y: 430, w: 92,  h: 180, label: "Dusty fern" },
  door:     { x: 1002, y: 84, w: 218, h: 526, label: "Vault door" },
  keypad:   { x: 952, y: 300, w: 44,  h: 96,  label: "Keypad" },
  padlock:  { x: 1030, y: 330, w: 56,  h: 76,  label: "Padlock" },
  lamp:     { x: 742, y: 330, w: 66,  h: 96,  label: "Oil lamp" },
  window:   { x: 812, y: 96,  w: 150, h: 210, label: "Barred window" },
};

export const ITEMS = {
  brassKey:    { name: "Brass key",    hint: "Small, warm. Fits a desk drawer." },
  note:        { name: "Folded note",  hint: "\"The vault remembers the hour the shop stopped.\"" },
  screwdriver: { name: "Screwdriver",  hint: "For panels that were never meant to open." },
  ironKey:     { name: "Iron key",     hint: "Heavy. This is the padlock's key." },
  codeCard:    { name: "Code card",    hint: "Four boxes: hour, then minute. 07 : 25" },
};

export const HINTS = [
  "Something glints where feet have worn the rug thin.",
  "A small brass key wants a small brass lock. Try the desk.",
  "Read the note. Then look at the painting — really look.",
  "The painting's shelf is this shelf. Press its colours in order.",
  "The clock stopped at a particular hour. Give it that hour back.",
  "Iron for the padlock, numbers for the keypad. Both, then the handle.",
];
