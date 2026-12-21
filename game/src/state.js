// Pure game logic for The Night Archivist — no DOM, no canvas.
// main.js feeds it clicks/keys; a headless test can play the whole chain.

export const CODE = "4172";                 // gulls, lighthouse, waves, moons in the portrait
export const SYMBOLS = ["moon", "shell", "bell", "star"];
export const DIAL_TARGET = [1, 2, 3];       // shell, bell, star — the tide going OUT

export const ITEMS = {
  screwdriver: { name: "Rusty screwdriver", blurb: "Flat-head, muddy." },
  brassKey:    { name: "Brass key",        blurb: "Stamped: PADLOCK 1" },
  bookmark:    { name: "Tide bookmark",    blurb: "In: star, bell, shell" },
};

export function createGame() {
  return {
    startedAt: Date.now(), elapsed: 0, moves: 0, mistakes: 0, hints: 0,
    inventory: [], selected: null,
    rugLifted: false, ventOpen: false, drawerOpen: false, lampOn: true,
    lock1: false, lock2: false, lock3: false, escaped: false,
    dials: [0, 0, 0], keypad: "", keypadOpen: false,
    seenPortrait: false, seenNote: false, seenBookmark: false,
    message: "The archive flooded at midnight. Three locks hold the iron door — and the water is still rising.",
    lastProgressAt: Date.now(), flash: null, // {id, until, good}
  };
}

const has = (s, id) => s.inventory.includes(id);
function give(s, id) { if (!has(s, id)) s.inventory.push(id); }
function progress(s, msg, flashId) {
  s.message = msg; s.lastProgressAt = Date.now();
  if (flashId) s.flash = { id: flashId, until: Date.now() + 900, good: true };
  return "progress";
}
function say(s, msg, flashId) {
  s.message = msg;
  if (flashId) s.flash = { id: flashId, until: Date.now() + 500, good: false };
  return "info";
}

// Every clickable thing in the room, in Tab order.
export const HOTSPOTS = [
  { id: "bookshelf", label: "Bookshelf — one book leans out", x: 44,  y: 116, w: 252, h: 438 },
  { id: "portrait",  label: "Portrait of the harbour",        x: 330, y: 104, w: 178, h: 196 },
  { id: "desk",      label: "Archivist's desk & note",        x: 322, y: 408, w: 196, h: 150 },
  { id: "rug",       label: "Sodden rug, corner lifted",      x: 392, y: 530, w: 470, h: 66 },
  { id: "door",      label: "Iron door — three locks",        x: 532, y: 84,  w: 238, h: 512 },
  { id: "padlock",   label: "Lock 1 · brass padlock",         x: 606, y: 452, w: 92,  h: 104 },
  { id: "keypad",    label: "Lock 2 · keypad",                x: 792, y: 238, w: 76,  h: 150 },
  { id: "dial0",     label: "Lock 3 · tide dial I",           x: 566, y: 176, w: 52,  h: 52 },
  { id: "dial1",     label: "Lock 3 · tide dial II",          x: 626, y: 176, w: 52,  h: 52 },
  { id: "dial2",     label: "Lock 3 · tide dial III",         x: 686, y: 176, w: 52,  h: 52 },
  { id: "vent",      label: "Wall vent, four screws",         x: 916, y: 414, w: 112, h: 92 },
  { id: "window",    label: "Window — rain, harbour",         x: 902, y: 100, w: 292, h: 252 },
  { id: "clock",     label: "Stopped clock",                  x: 1086, y: 372, w: 96, h: 96 },
];

export function act(s, id) {
  if (s.escaped) return say(s, "You are out. Press R to be locked in again.");
  s.moves++;
  switch (id) {
    case "rug":
      if (!has(s, "screwdriver")) {
        s.rugLifted = true; give(s, "screwdriver");
        return progress(s, "Under the rug: a rusty screwdriver, hidden by someone who also wanted out. Taken.", "rug");
      }
      return say(s, "Only wet wool and a tide-line of silt under the rug now.");
    case "vent":
      if (s.ventOpen) return say(s, "The vent hangs open. Nothing else hides in the duct but cold air.");
      if (!has(s, "screwdriver"))
        return say(s, "Four flat-head screws hold the vent. Bare fingers won't turn them.", "vent");
      s.ventOpen = true; give(s, "brassKey");
      return progress(s, "Screws out, vent swung wide — a brass key taped inside the duct. Taken.", "vent");
    case "padlock":
      if (s.lock1) return say(s, "Lock 1 hangs open, dripping.");
      if (!has(s, "brassKey"))
        return say(s, "Lock 1: a fat brass padlock. It wants its own key, not optimism.", "padlock");
      s.lock1 = true;
      return progress(s, "The brass key turns with a clunk like a drowned bell. LOCK 1 OPEN.", "padlock");
    case "portrait":
      s.seenPortrait = true;
      return say(s, "The portrait counts, left to right: 4 gulls, 1 lighthouse, 7 waves, 2 moons. Archivists hide numbers in plain sight.");
    case "bookshelf":
      if (!has(s, "bookmark")) {
        give(s, "bookmark"); s.seenBookmark = true;
        return progress(s, "One book leans out: “Tides for Keepers”. Its bookmark reads: “Tide coming in: star, bell, shell.” Taken.", "bookshelf");
      }
      return say(s, "Swollen spines, gilt titles: Bells, Shells, Stars, Moons. The bookmark is already yours.");
    case "desk":
      s.drawerOpen = true; s.seenNote = true;
      return say(s, "Desk note, in a careful hand: “The keypad counts the portrait. The dials remember the tide going OUT — locks read the water backwards.”");
    case "clock":
      return say(s, "The clock stopped at 4:17 when the water came in. It ticks anyway, very slowly, backwards.");
    case "window":
      return say(s, "Rain, harbour lights, a boat that is not coming. The water outside is lower than the water in here. Rude.");
    case "keypad":
      if (s.lock2) return say(s, "Lock 2's keypad glows green. It has done its one job.");
      s.keypadOpen = true;
      return say(s, s.seenPortrait
        ? "Keypad awake. Four digits — the portrait was counting something."
        : "Keypad awake. Four digits. Somewhere in this room, something is counting.");
    case "dial0": case "dial1": case "dial2": {
      const i = Number(id.slice(4));
      if (s.lock3) return say(s, "The tide dials sit at shell, bell, star. The third lock is open.");
      if (!s.lock2) {
        s.mistakes++;
        return say(s, "The dials are dead — no power until the keypad lock (Lock 2) opens.", id);
      }
      s.dials[i] = (s.dials[i] + 1) % SYMBOLS.length;
      const now = s.dials.map(d => SYMBOLS[d]).join(", ");
      if (s.dials.every((d, j) => d === DIAL_TARGET[j])) {
        s.lock3 = true;
        return progress(s, "Shell, bell, star — the tide going out. Something deep in the door lets go. LOCK 3 OPEN.", "door");
      }
      return say(s, `Dial ${"I II III".split(" ")[i]} clicks to ${SYMBOLS[s.dials[i]]}. The three read: ${now}.`, id);
    }
    case "door": {
      const open = [s.lock1, s.lock2, s.lock3].filter(Boolean).length;
      if (open < 3)
        return say(s, `You heave. The door gives a millimetre and thinks better of it. ${open} of 3 locks open.`, "door");
      s.escaped = true; s.keypadOpen = false;
      return progress(s, "Padlock, keypad, tide dials — all open. The iron door swings out onto dry stone and morning.", "door");
    }
    default:
      return say(s, "Nothing there but damp.");
  }
}

export function enterDigit(s, d) {
  if (s.lock2 || s.escaped) return "info";
  if (d === "C") { s.keypad = ""; return say(s, "Keypad cleared."); }
  if (s.keypad.length >= 4) return "info";
  s.keypad += d; s.moves++;
  if (s.keypad.length < 4) return say(s, `Keypad: ${"●".repeat(s.keypad.length)}${"○".repeat(4 - s.keypad.length)}`);
  if (s.keypad === CODE) {
    s.lock2 = true; s.keypadOpen = false;
    return progress(s, "4-1-7-2. The keypad chirps, the bolt slides, and the tide dials wake with a hum. LOCK 2 OPEN.", "keypad");
  }
  s.mistakes++; const wrong = s.keypad; s.keypad = "";
  return say(s, `Keypad buzzes red at ${wrong}. The portrait counts left to right — gulls first.`, "keypad");
}

// A hint exists, but only once the room has had a fair chance to teach you.
export const HINT_STALL_MS = 40000;
export function hint(s, now = Date.now()) {
  const waited = now - s.lastProgressAt;
  if (waited < HINT_STALL_MS && !s.escaped)
    return say(s, `The room is still teaching you. A hint unlocks after ${Math.ceil((HINT_STALL_MS - waited) / 1000)}s without progress.`);
  s.hints++; s.lastProgressAt = now;
  if (!has(s, "screwdriver")) return say(s, "Hint: something glints under the lifted corner of the rug.");
  if (!has(s, "brassKey")) return say(s, "Hint: flat-head screws, flat-head screwdriver — try the wall vent.");
  if (!s.lock1) return say(s, "Hint: the brass key fits the brass padlock (Lock 1, low on the door).");
  if (!s.lock2) return say(s, "Hint: count the portrait left to right — gulls, lighthouse, waves, moons — into the keypad.");
  if (!has(s, "bookmark")) return say(s, "Hint: one book leans out of the shelf. Its bookmark names the tide order.");
  if (!s.lock3) return say(s, "Hint: bookmark = tide coming IN (star, bell, shell). Locks read it backwards: shell, bell, star.");
  if (!s.escaped) return say(s, "Hint: all three locks are open. Heave the door itself.");
  return say(s, "You escaped. R locks you in again.");
}

export function score(s) {
  const secs = Math.floor(s.elapsed / 1000);
  return Math.max(100, 3000 - secs * 5 - s.mistakes * 60 - s.hints * 150 - s.moves * 2);
}
export const locksOpen = s => [s.lock1, s.lock2, s.lock3].filter(Boolean).length;
