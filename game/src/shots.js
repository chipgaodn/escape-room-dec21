// Deterministic screenshot states (?shot=start|play|dial|end).
// Each is a real mid-game state reached by the normal rules, frozen for the camera.
export function applyShot(s, name) {
  const now = Date.now();
  if (name === "start") {
    // A couple of finds already in hand; all three locks still shut.
    s.inventory = ["screwdriver", "bookmark"];
    s.rugLifted = true; s.seenPortrait = true; s.seenBookmark = true;
    s.elapsed = 94000; s.moves = 7;
    s.message = "Portrait counted, bookmark pocketed. The vent's four screws are waiting for this screwdriver.";
  } else if (name === "play") {
    s.inventory = ["screwdriver", "brassKey", "bookmark"];
    s.rugLifted = s.ventOpen = s.lock1 = true;
    s.seenPortrait = s.seenNote = s.seenBookmark = true;
    s.keypadOpen = true; s.keypad = "41";
    s.elapsed = 187000; s.moves = 14;
    s.message = "Lock 1 open. Keypad: 4 gulls, 1 lighthouse… the portrait keeps counting.";
  } else if (name === "dial") {
    s.inventory = ["screwdriver", "brassKey", "bookmark"];
    s.rugLifted = s.ventOpen = s.lock1 = s.lock2 = true;
    s.seenPortrait = s.seenNote = s.seenBookmark = true;
    s.dials = [1, 2, 0]; // shell, bell, moon — one click from star
    s.elapsed = 264000; s.moves = 21;
    s.message = "Dials read shell, bell, moon. The tide going out wants shell, bell, star.";
  } else if (name === "end") {
    s.inventory = ["screwdriver", "brassKey", "bookmark"];
    s.rugLifted = s.ventOpen = s.lock1 = s.lock2 = s.lock3 = s.escaped = true;
    s.dials = [1, 2, 3];
    s.seenPortrait = s.seenNote = s.seenBookmark = true;
    s.elapsed = 312000; s.moves = 24; s.hints = 0; s.mistakes = 1;
    s.message = "Padlock, keypad, tide dials — all open. Morning, dry stone, freedom.";
  } else return false;
  s.lastProgressAt = now;
  return true;
}
