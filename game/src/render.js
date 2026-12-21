// All art is drawn in code: one flooded archive room, single frame, 1280x720.
import { HOTSPOTS, ITEMS, SYMBOLS, locksOpen, score } from "./state.js";

export const W = 1280, H = 720;
const INK = "#07151a", TEAL = "#10333d", TEAL2 = "#17424e", BRASS = "#c9a24b",
  PARCH = "#e8dcc0", RUST = "#b0563a", SEA = "#7fd1c0", RED = "#e05a4e", GREEN = "#69d98c";

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r); c.closePath();
}
function txt(c, s, x, y, size, color = PARCH, align = "left", font = "Georgia,serif", bold = false) {
  c.fillStyle = color; c.font = `${bold ? "bold " : ""}${size}px ${font}`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y);
}
const rnd = seed => { let n = seed; return () => (n = (n * 16807) % 2147483647) / 2147483647; };

export function drawSymbol(c, name, x, y, r, color = BRASS) {
  c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = Math.max(2, r / 7);
  if (name === "moon") { // true crescent path — no compositing holes
    c.beginPath();
    c.arc(x, y, r * 0.85, Math.PI * 0.32, Math.PI * 1.68);
    c.arc(x + r * 0.42, y - r * 0.1, r * 0.68, Math.PI * 1.62, Math.PI * 0.38, true);
    c.closePath(); c.fill();
  } else if (name === "star") {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    c.closePath(); c.fill();
  } else if (name === "bell") {
    c.beginPath(); c.moveTo(x - r * 0.75, y + r * 0.55);
    c.quadraticCurveTo(x - r * 0.6, y - r * 0.7, x, y - r * 0.8);
    c.quadraticCurveTo(x + r * 0.6, y - r * 0.7, x + r * 0.75, y + r * 0.55);
    c.closePath(); c.fill();
    c.beginPath(); c.arc(x, y + r * 0.8, r * 0.22, 0, 7); c.fill();
  } else { // shell: a fan of ribs
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI / 2 + i * 0.38;
      c.beginPath(); c.moveTo(x, y + r * 0.75);
      c.lineTo(x + Math.cos(a) * r, y + r * 0.75 + Math.sin(a) * r * 1.45); c.stroke();
    }
    c.beginPath(); c.arc(x, y + r * 0.75, r * 1.02, Math.PI * 1.18, Math.PI * 1.82); c.stroke();
  }
  c.restore();
}

function drawItemIcon(c, id, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 4; c.lineCap = "round";
  if (id === "screwdriver") {
    c.strokeStyle = "#cfd8dc"; c.beginPath(); c.moveTo(-16, 14); c.lineTo(8, -10); c.stroke();
    c.strokeStyle = RUST; c.lineWidth = 9; c.beginPath(); c.moveTo(8, -10); c.lineTo(20, -22); c.stroke();
  } else if (id === "brassKey") {
    c.strokeStyle = BRASS; c.beginPath(); c.arc(-12, -8, 9, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-5, -1); c.lineTo(20, 20); c.moveTo(13, 13); c.lineTo(20, 8);
    c.moveTo(18, 18); c.lineTo(25, 13); c.stroke();
  } else { // bookmark
    c.fillStyle = "#7a2e3f"; rr(c, -10, -24, 20, 46, 3); c.fill();
    c.fillStyle = TEAL; c.beginPath(); c.moveTo(-10, 22); c.lineTo(0, 12); c.lineTo(10, 22); c.closePath(); c.fill();
    drawSymbol(c, "star", 0, -10, 7, PARCH);
  }
  c.restore();
}

function room(c, s, t) {
  // wall: uneasy teal stripes + wainscot
  const g = c.createLinearGradient(0, 44, 0, 640);
  g.addColorStop(0, TEAL2); g.addColorStop(0.7, TEAL); g.addColorStop(1, "#0a242e");
  c.fillStyle = g; c.fillRect(0, 44, W, 596);
  c.fillStyle = "rgba(255,255,255,0.035)";
  for (let x = 0; x < W; x += 64) c.fillRect(x, 44, 30, 470);
  c.fillStyle = "#081e26"; c.fillRect(0, 500, W, 14);
  c.strokeStyle = "rgba(201,162,75,0.35)"; c.beginPath(); c.moveTo(0, 500); c.lineTo(W, 500); c.stroke();
  // tide stain creeping up the wall
  c.fillStyle = "rgba(90,160,140,0.13)"; c.fillRect(0, 470, W, 44);
  // floor planks in perspective
  const fg = c.createLinearGradient(0, 514, 0, 640);
  fg.addColorStop(0, "#2c2118"); fg.addColorStop(1, "#17100b");
  c.fillStyle = fg; c.fillRect(0, 514, W, 126);
  c.strokeStyle = "rgba(0,0,0,0.55)"; c.lineWidth = 2;
  for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(640 + i * 70, 514); c.lineTo(640 + i * 150, 640); c.stroke(); }
  for (const y of [540, 575, 612]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // floodwater sheen, gently moving
  c.fillStyle = "rgba(80,180,190,0.10)"; c.fillRect(0, 596, W, 44);
  c.strokeStyle = "rgba(160,230,220,0.35)"; c.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const x = ((i * 173 + t * 0.02) % 1300) - 10, y = 604 + (i % 4) * 9;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 42, y); c.stroke();
  }
}

function bookshelf(c, s) {
  c.fillStyle = "#241811"; rr(c, 40, 108, 262, 452, 6); c.fill();
  c.strokeStyle = "#4a3421"; c.lineWidth = 4; rr(c, 40, 108, 262, 452, 6); c.stroke();
  const cols = ["#6e3b2e", "#31556b", "#5d6b35", "#7a5a2e", "#4b3a63", "#71504a", "#2e5d54"];
  const rand = rnd(4172);
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 128 + shelf * 108;
    let x = 56;
    while (x < 272) {
      const w = 14 + rand() * 14, h = 66 + rand() * 22;
      const lean = shelf === 1 && x > 190 && x < 215 && !s.inventory.includes("bookmark");
      c.save(); if (lean) { c.translate(x + w / 2, y + 84); c.rotate(-0.16); c.translate(-x - w / 2, -y - 84); }
      c.fillStyle = lean ? "#a8842f" : cols[Math.floor(rand() * cols.length)];
      c.fillRect(x, y + 84 - h, w, h);
      c.fillStyle = "rgba(232,220,192,0.75)"; c.fillRect(x + 3, y + 92 - h, w - 6, 3);
      c.restore(); x += w + 3;
    }
    c.fillStyle = "#3a2817"; c.fillRect(48, y + 84, 246, 10);
  }
  txt(c, "TIDES · BELLS · SHELLS", 171, 542, 13, "rgba(232,220,192,0.65)", "center", "Georgia,serif", true);
}

function portrait(c, s) {
  c.fillStyle = "#3a2a14"; rr(c, 326, 100, 186, 204, 4); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 3; rr(c, 334, 108, 170, 168, 2); c.stroke();
  const g = c.createLinearGradient(0, 108, 0, 276);
  g.addColorStop(0, "#1b3a52"); g.addColorStop(0.62, "#2e5d6b"); g.addColorStop(1, "#12303c");
  c.fillStyle = g; c.fillRect(337, 111, 164, 162);
  // two moons
  drawSymbol(c, "moon", 468, 140, 17, "#f2e7c4"); drawSymbol(c, "moon", 352, 128, 9, "#d9cfa8");
  // four gulls
  c.strokeStyle = "#eef3ee"; c.lineWidth = 3; c.lineCap = "round";
  for (const [x, y, r] of [[372, 158, 13], [408, 146, 11], [442, 164, 12], [392, 182, 9]]) {
    c.beginPath(); c.arc(x - r / 2, y, r / 2, Math.PI * 1.15, Math.PI * 1.9); c.stroke();
    c.beginPath(); c.arc(x + r / 2, y, r / 2, Math.PI * 1.1, Math.PI * 1.85); c.stroke();
  }
  // one lighthouse
  c.fillStyle = "#e8dcc0"; c.beginPath();
  c.moveTo(452, 248); c.lineTo(459, 188); c.lineTo(473, 188); c.lineTo(480, 248); c.closePath(); c.fill();
  c.fillStyle = RUST; c.fillRect(456, 206, 20, 12); c.fillRect(454, 228, 24, 12);
  c.fillStyle = "#ffd977"; c.beginPath(); c.arc(466, 182, 7, 0, 7); c.fill();
  c.fillStyle = "rgba(255,217,119,0.20)";
  c.beginPath(); c.moveTo(466, 182); c.lineTo(350, 214); c.lineTo(350, 240); c.closePath(); c.fill();
  // seven waves
  c.strokeStyle = SEA; c.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const y = 250 + (i % 2) * 11, x = 344 + i * 22;
    c.beginPath(); c.arc(x + 9, y, 9, Math.PI, 0); c.stroke();
  }
  txt(c, "“THE HARBOUR, COUNTED”", 419, 292, 13, BRASS, "center", "Georgia,serif", true);
}

function desk(c, s, t) {
  // lamp glow first
  if (s.lampOn) {
    const flick = 0.92 + Math.sin(t * 0.011) * 0.04 + Math.sin(t * 0.047) * 0.03;
    const g = c.createRadialGradient(478, 392, 8, 478, 392, 190 * flick);
    g.addColorStop(0, "rgba(255,205,110,0.42)"); g.addColorStop(1, "rgba(255,205,110,0)");
    c.fillStyle = g; c.fillRect(280, 200, 400, 380);
  }
  c.fillStyle = "#33241a"; c.fillRect(322, 452, 196, 16);       // top
  c.fillRect(334, 468, 172, 88);                                 // body
  c.fillStyle = s.drawerOpen ? "#17100b" : "#241811";
  c.fillRect(346, 482, 148, 34);
  c.strokeStyle = BRASS; c.lineWidth = 2; c.strokeRect(346, 482, 148, 34);
  c.fillStyle = BRASS; c.beginPath(); c.arc(420, 499, 5, 0, 7); c.fill();
  txt(c, s.drawerOpen ? "note read" : "drawer", 420, 538, 12, "rgba(232,220,192,0.6)", "center");
  // papers + note
  c.save(); c.translate(392, 438); c.rotate(-0.06);
  c.fillStyle = PARCH; c.fillRect(-42, -16, 84, 32);
  c.strokeStyle = "#8a7a5a"; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-34, -7 + i * 8); c.lineTo(30 - i * 9, -7 + i * 8); c.stroke(); }
  c.restore();
  txt(c, "the note", 392, 414, 12, "rgba(232,220,192,0.75)", "center");
  // lamp
  c.strokeStyle = "#1c1c22"; c.lineWidth = 5;
  c.beginPath(); c.moveTo(486, 452); c.lineTo(478, 404); c.stroke();
  c.fillStyle = s.lampOn ? "#ffd977" : "#5a5348";
  c.beginPath(); c.moveTo(458, 404); c.lineTo(498, 404); c.lineTo(488, 378); c.lineTo(468, 378); c.closePath(); c.fill();
  // mug, steaming faintly
  c.fillStyle = "#31556b"; rr(c, 336, 430, 22, 20, 3); c.fill();
}

function door(c, s, t) {
  // stone arch
  c.fillStyle = "#22303a";
  c.beginPath(); c.moveTo(516, 600); c.lineTo(516, 190);
  c.arc(651, 190, 135, Math.PI, 0); c.lineTo(786, 600); c.closePath(); c.fill();
  c.strokeStyle = "rgba(201,162,75,0.4)"; c.lineWidth = 3; c.stroke();
  if (s.escaped) {
    const g = c.createLinearGradient(0, 90, 0, 600);
    g.addColorStop(0, "#ffe9b0"); g.addColorStop(1, "#f7c873");
    c.fillStyle = g;
    c.beginPath(); c.moveTo(540, 596); c.lineTo(540, 196);
    c.arc(651, 196, 111, Math.PI, 0); c.lineTo(762, 596); c.closePath(); c.fill();
    drawSymbol(c, "star", 651, 210, 26, "#fff7dd");
    c.fillStyle = "rgba(255,220,150,0.35)";
    c.beginPath(); c.moveTo(560, 596); c.lineTo(742, 596); c.lineTo(880, 640); c.lineTo(430, 640); c.closePath(); c.fill();
    // swung-open door leaf, foreshortened on the left
    c.fillStyle = "#1d3a42";
    c.beginPath(); c.moveTo(540, 596); c.lineTo(540, 210); c.lineTo(468, 250); c.lineTo(468, 596); c.closePath(); c.fill();
    c.strokeStyle = BRASS; c.lineWidth = 3; c.stroke();
    txt(c, "OUT", 651, 330, 44, "#7a5510", "center", "Georgia,serif", true);
    return;
  }
  // iron leaf
  const g = c.createLinearGradient(532, 0, 770, 0);
  g.addColorStop(0, "#1d3a42"); g.addColorStop(0.5, "#28505c"); g.addColorStop(1, "#173039");
  c.fillStyle = g;
  c.beginPath(); c.moveTo(540, 596); c.lineTo(540, 196);
  c.arc(651, 196, 111, Math.PI, 0); c.lineTo(762, 596); c.closePath(); c.fill();
  c.strokeStyle = "rgba(0,0,0,0.6)"; c.lineWidth = 3;
  for (const x of [596, 651, 706]) { c.beginPath(); c.moveTo(x, 130); c.lineTo(x, 596); c.stroke(); }
  c.fillStyle = "#0e222a";
  for (let y = 150; y < 590; y += 56) for (const x of [556, 746]) {
    c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
    c.fillStyle = "rgba(201,162,75,0.7)"; c.beginPath(); c.arc(x - 1, y - 1, 2, 0, 7); c.fill();
    c.fillStyle = "#0e222a";
  }
  // wheel handle
  c.strokeStyle = BRASS; c.lineWidth = 7;
  c.beginPath(); c.arc(651, 352, 40, 0, 7); c.stroke();
  c.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + (locksOpen(s) * 0.5);
    c.beginPath(); c.moveTo(651, 352); c.lineTo(651 + Math.cos(a) * 40, 352 + Math.sin(a) * 40); c.stroke();
  }
  c.fillStyle = BRASS; c.beginPath(); c.arc(651, 352, 9, 0, 7); c.fill();
  lockPlates(c, s, t);
}

function lockPlate(c, x, y, w, label, open) {
  c.fillStyle = "rgba(7,21,26,0.82)"; rr(c, x, y, w, 34, 8); c.fill();
  c.strokeStyle = open ? GREEN : RED; c.lineWidth = 2; rr(c, x, y, w, 34, 8); c.stroke();
  c.fillStyle = open ? GREEN : RED; c.beginPath(); c.arc(x + 15, y + 17, 6, 0, 7); c.fill();
  txt(c, label + (open ? " ✓" : ""), x + w / 2 + 9, y + 18, 13.5,
    open ? GREEN : "#f0c9c2", "center", "system-ui,sans-serif", true);
}

function lockPlates(c, s, t) {
  // Lock 3: tide dials across the top of the door
  lockPlate(c, 556, 132, 190, "LOCK 3 · TIDE DIALS", s.lock3);
  HOTSPOTS.filter(h => h.id.startsWith("dial")).forEach((h, i) => {
    const cx = h.x + 26, cy = h.y + 26;
    c.fillStyle = "#0c262f"; c.beginPath(); c.arc(cx, cy, 27, 0, 7); c.fill();
    c.strokeStyle = s.lock3 ? GREEN : BRASS; c.lineWidth = 3;
    c.beginPath(); c.arc(cx, cy, 27, 0, 7); c.stroke();
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      c.strokeStyle = "rgba(232,220,192,0.5)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22);
      c.lineTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26); c.stroke();
    }
    drawSymbol(c, SYMBOLS[s.dials[i]], cx, cy, 15, s.lock2 || s.lock3 ? PARCH : "#6d7d80");
    txt(c, "I II III".split(" ")[i], cx, cy + 40, 12, "rgba(232,220,192,0.8)", "center", "Georgia,serif", true);
  });
  // Lock 2 plate (the keypad itself is on the wall)
  lockPlate(c, 556, 262, 190, "LOCK 2 · KEYPAD", s.lock2);
  // Lock 1: padlock low on the door
  lockPlate(c, 556, 408, 190, "LOCK 1 · PADLOCK", s.lock1);
  c.save(); c.translate(651, 500); if (s.lock1) c.rotate(0.5);
  c.strokeStyle = "#9aa7ab"; c.lineWidth = 9;
  c.beginPath(); c.arc(s.lock1 ? 16 : 0, -34, 24, Math.PI, s.lock1 ? Math.PI * 0.15 : 0); c.stroke();
  const g = c.createLinearGradient(-34, 0, 34, 0);
  g.addColorStop(0, "#8a6a24"); g.addColorStop(0.5, "#e3bc5e"); g.addColorStop(1, "#8a6a24");
  c.fillStyle = g; rr(c, -36, -34, 72, 62, 9); c.fill();
  c.strokeStyle = "#5e4712"; c.lineWidth = 3; rr(c, -36, -34, 72, 62, 9); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(0, -8, 8, 0, 7); c.fill();
  c.fillRect(-3, -8, 6, 18);
  c.restore();
}

function keypadWall(c, s) {
  c.fillStyle = "#101d24"; rr(c, 788, 232, 84, 162, 10); c.fill();
  c.strokeStyle = s.lock2 ? GREEN : BRASS; c.lineWidth = 3; rr(c, 788, 232, 84, 162, 10); c.stroke();
  txt(c, "LOCK 2", 830, 252, 14, s.lock2 ? GREEN : BRASS, "center", "system-ui,sans-serif", true);
  c.fillStyle = "#06231c"; rr(c, 800, 264, 60, 26, 4); c.fill();
  txt(c, s.lock2 ? "OPEN" : ("●".repeat(s.keypad.length) + "○".repeat(4 - s.keypad.length)),
    830, 278, 15, s.lock2 ? GREEN : SEA, "center", "system-ui,sans-serif", true);
  for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
    c.fillStyle = "#1d343e"; rr(c, 800 + col * 22, 300 + r * 24, 18, 19, 4); c.fill();
    txt(c, String(r * 3 + col + 1), 809 + col * 22, 310 + r * 24, 12, PARCH, "center", "system-ui,sans-serif", true);
  }
  txt(c, "click keypad", 830, 406, 12, "rgba(232,220,192,0.7)", "center");
}

function windowAndClock(c, s, t) {
  c.fillStyle = "#0a1e2e"; rr(c, 898, 96, 300, 260, 8); c.fill();
  const g = c.createLinearGradient(0, 96, 0, 356);
  g.addColorStop(0, "#16324a"); g.addColorStop(0.66, "#1d4453"); g.addColorStop(1, "#0f2c38");
  c.fillStyle = g; rr(c, 906, 104, 284, 244, 6); c.fill();
  drawSymbol(c, "moon", 1128, 150, 26, "#f2e7c4");
  c.fillStyle = "#ffd977";
  for (const [x, y] of [[940, 300], [986, 312], [1040, 296], [1108, 310], [1150, 298]]) {
    c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 0.004 + x); c.fillRect(x, y, 5, 5);
  }
  c.globalAlpha = 1;
  c.strokeStyle = "rgba(127,209,192,0.65)"; c.lineWidth = 3;
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(936 + i * 44, 330, 18, Math.PI, 0); c.stroke(); }
  // rain
  c.strokeStyle = "rgba(190,225,235,0.5)"; c.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const x = 912 + ((i * 61) % 272), y = 108 + ((i * 97 + t * 0.35) % 236);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 16); c.stroke();
  }
  c.strokeStyle = "#33241a"; c.lineWidth = 8; rr(c, 898, 96, 300, 260, 8); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(1048, 96); c.lineTo(1048, 356);
  c.moveTo(898, 226); c.lineTo(1198, 226); c.stroke();
  txt(c, "the harbour, not helping", 1048, 372, 12, "rgba(232,220,192,0.65)", "center");
  // stopped clock, 4:17
  c.fillStyle = "#e8dcc0"; c.beginPath(); c.arc(1134, 420, 44, 0, 7); c.fill();
  c.strokeStyle = "#33241a"; c.lineWidth = 6; c.beginPath(); c.arc(1134, 420, 44, 0, 7); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = "round";
  const ha = (4.28 / 12) * Math.PI * 2 - Math.PI / 2, ma = (17 / 60) * Math.PI * 2 - Math.PI / 2;
  c.beginPath(); c.moveTo(1134, 420); c.lineTo(1134 + Math.cos(ha) * 24, 420 + Math.sin(ha) * 24); c.stroke();
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(1134, 420); c.lineTo(1134 + Math.cos(ma) * 34, 420 + Math.sin(ma) * 34); c.stroke();
  txt(c, "4:17", 1134, 478, 13, "rgba(232,220,192,0.75)", "center", "Georgia,serif", true);
}

function ventAndRug(c, s, t) {
  // vent
  c.fillStyle = s.ventOpen ? "#050d11" : "#2a3d45"; rr(c, 912, 410, 120, 100, 6); c.fill();
  c.strokeStyle = "#57666c"; c.lineWidth = 3; rr(c, 912, 410, 120, 100, 6); c.stroke();
  if (!s.ventOpen) {
    c.strokeStyle = "rgba(0,0,0,0.55)"; c.lineWidth = 5;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(924, 432 + i * 20); c.lineTo(1020, 432 + i * 20); c.stroke(); }
    c.fillStyle = "#c8d2d6";
    for (const [x, y] of [[924, 422], [1020, 422], [924, 498], [1020, 498]]) {
      c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill();
      c.strokeStyle = INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 4, y); c.stroke();
    }
  } else {
    c.save(); c.translate(912, 460); c.rotate(0.65);
    c.fillStyle = "#2a3d45"; rr(c, -8, -50, 16, 100, 4); c.fill(); c.restore();
  }
  txt(c, "vent", 972, 526, 12, "rgba(232,220,192,0.7)", "center");
  // rug with tide symbols along its border (kept clear of the narration strip)
  c.fillStyle = "#4a2436";
  c.beginPath(); c.moveTo(420, 534); c.lineTo(884, 534); c.lineTo(922, 594); c.lineTo(384, 594); c.closePath(); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 3; c.stroke();
  c.strokeStyle = "rgba(201,162,75,0.55)"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(446, 546); c.lineTo(858, 546); c.lineTo(886, 584); c.lineTo(418, 584); c.closePath(); c.stroke();
  ["shell", "bell", "star", "moon"].forEach((n, i) =>
    drawSymbol(c, n, 520 + i * 92, 565, 12, "rgba(232,220,192,0.85)"));
  // lifted corner + screwdriver glint
  c.fillStyle = "#5d2f45";
  c.beginPath(); c.moveTo(384, 594); c.lineTo(454, 594); c.lineTo(412, 552); c.closePath(); c.fill();
  c.strokeStyle = BRASS; c.stroke();
  if (!s.inventory.includes("screwdriver")) {
    drawItemIcon(c, "screwdriver", 436, 580, 0.8);
    const tw = 0.5 + 0.5 * Math.sin(t * 0.006);
    drawSymbol(c, "star", 462, 564, 7 + tw * 3, `rgba(255,240,190,${0.5 + tw * 0.5})`);
  }
}

function hud(c, s) {
  c.fillStyle = "rgba(5,16,20,0.94)"; c.fillRect(0, 0, W, 44);
  c.strokeStyle = "rgba(201,162,75,0.5)"; c.beginPath(); c.moveTo(0, 44); c.lineTo(W, 44); c.stroke();
  txt(c, "THE NIGHT ARCHIVIST", 22, 23, 21, PARCH, "left", "Georgia,serif", true);
  txt(c, "one room · three locks · rising water", 300, 23, 14, "rgba(232,220,192,0.65)");
  const mm = String(Math.floor(s.elapsed / 60000)).padStart(2, "0"),
        ss = String(Math.floor(s.elapsed / 1000) % 60).padStart(2, "0");
  txt(c, `⏱ ${mm}:${ss}   moves ${s.moves}`, 1248, 23, 16, SEA, "right", "system-ui,sans-serif", true);
  for (let i = 0; i < 3; i++) {
    const open = [s.lock1, s.lock2, s.lock3][i], x = 566 + i * 118;
    c.fillStyle = open ? "rgba(105,217,140,0.18)" : "rgba(224,90,78,0.16)";
    rr(c, x, 8, 108, 28, 14); c.fill();
    c.strokeStyle = open ? GREEN : RED; c.lineWidth = 2; rr(c, x, 8, 108, 28, 14); c.stroke();
    txt(c, `LOCK ${i + 1} ${open ? "OPEN" : "SHUT"}`, x + 54, 23, 13,
      open ? GREEN : "#f0c9c2", "center", "system-ui,sans-serif", true);
  }
}

function wrap(c, text, x, y, maxW, lh, size, color) {
  c.font = `${size}px Georgia,serif`; c.fillStyle = color; c.textAlign = "left"; c.textBaseline = "middle";
  const words = text.split(" "); let line = "", yy = y;
  for (const w of words) {
    if (c.measureText(line + w).width > maxW && line) { c.fillText(line, x, yy); line = ""; yy += lh; }
    line += w + " ";
  }
  if (line) c.fillText(line, x, yy);
  return yy;
}

export const INV_SLOTS = [0, 1, 2, 3].map(i => ({ x: 196 + i * 196, y: 650, w: 184, h: 58 }));
function inventory(c, s) {
  c.fillStyle = "rgba(5,16,20,0.96)"; c.fillRect(0, 640, W, 80);
  c.strokeStyle = "rgba(201,162,75,0.55)"; c.beginPath(); c.moveTo(0, 640); c.lineTo(W, 640); c.stroke();
  txt(c, "INVENTORY", 22, 666, 16, BRASS, "left", "system-ui,sans-serif", true);
  txt(c, "found items", 22, 690, 12, "rgba(232,220,192,0.6)");
  INV_SLOTS.forEach((slot, i) => {
    const id = s.inventory[i];
    c.fillStyle = id ? "rgba(232,220,192,0.10)" : "rgba(255,255,255,0.03)";
    rr(c, slot.x, slot.y, slot.w, slot.h, 9); c.fill();
    c.strokeStyle = s.selected === id && id ? SEA : id ? BRASS : "rgba(232,220,192,0.25)";
    c.lineWidth = s.selected === id && id ? 3 : 2;
    if (!id) c.setLineDash([5, 5]);
    rr(c, slot.x, slot.y, slot.w, slot.h, 9); c.stroke(); c.setLineDash([]);
    if (id) {
      drawItemIcon(c, id, slot.x + 34, slot.y + 30, 0.95);
      txt(c, ITEMS[id].name, slot.x + 66, slot.y + 20, 14.5, PARCH, "left", "Georgia,serif", true);
      txt(c, ITEMS[id].blurb, slot.x + 66, slot.y + 42, 11, "rgba(232,220,192,0.65)");
    } else txt(c, "— empty —", slot.x + slot.w / 2, slot.y + 30, 13, "rgba(232,220,192,0.35)", "center");
  });
  txt(c, "click / Tab+Enter · H hint · R restart · M mute", 1248, 680, 12.5,
    "rgba(232,220,192,0.6)", "right", "system-ui,sans-serif");
}

export const KEYPAD_BUTTONS = [];
for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++)
  KEYPAD_BUTTONS.push({ key: "123456789C0⌫"[r * 3 + col], x: 872 + col * 92, y: 318 + r * 62, w: 80, h: 52 });

function keypadPanel(c, s, hoverKey) {
  c.fillStyle = "rgba(4,12,16,0.55)"; c.fillRect(0, 44, W, 596);
  c.fillStyle = "#0e242e"; rr(c, 836, 128, 330, 478, 16); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 3; rr(c, 836, 128, 330, 478, 16); c.stroke();
  txt(c, "LOCK 2 · KEYPAD", 1001, 162, 24, PARCH, "center", "Georgia,serif", true);
  txt(c, s.seenPortrait ? "the portrait counts: gulls, lighthouse, waves, moons"
                         : "four digits — something in the room is counting",
    1001, 192, 14, SEA, "center");
  c.fillStyle = "#06231c"; rr(c, 872, 214, 258, 62, 10); c.fill();
  c.strokeStyle = SEA; c.lineWidth = 2; rr(c, 872, 214, 258, 62, 10); c.stroke();
  txt(c, ("● ".repeat(s.keypad.length) + "○ ".repeat(4 - s.keypad.length)).trim(),
    1001, 246, 34, SEA, "center", "system-ui,sans-serif", true);
  txt(c, s.keypad ? `entered ${s.keypad.split("").join(" · ")}` : "type digits or click · Esc closes",
    1001, 296, 13, "rgba(232,220,192,0.7)", "center");
  for (const b of KEYPAD_BUTTONS) {
    c.fillStyle = hoverKey === b.key ? "#2a5468" : "#1d343e";
    rr(c, b.x, b.y, b.w, b.h, 10); c.fill();
    c.strokeStyle = "rgba(201,162,75,0.6)"; c.lineWidth = 2; rr(c, b.x, b.y, b.w, b.h, 10); c.stroke();
    txt(c, b.key, b.x + b.w / 2, b.y + b.h / 2 + 1, 24, PARCH, "center", "system-ui,sans-serif", true);
  }
}

function endPanel(c, s) {
  c.fillStyle = "rgba(7,21,26,0.92)"; rr(c, 836, 150, 384, 330, 16); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 3; rr(c, 836, 150, 384, 330, 16); c.stroke();
  drawSymbol(c, "star", 1028, 202, 24, BRASS);
  txt(c, "YOU ESCAPED", 1028, 252, 38, PARCH, "center", "Georgia,serif", true);
  txt(c, "The Night Archivist leaves by the front door,", 1028, 290, 15, SEA, "center");
  txt(c, "dry-shod, before the tide could file her.", 1028, 312, 15, SEA, "center");
  const mm = Math.floor(s.elapsed / 60000), ss = Math.floor(s.elapsed / 1000) % 60;
  txt(c, `time ${mm}:${String(ss).padStart(2, "0")}   ·   moves ${s.moves}   ·   hints ${s.hints}`,
    1028, 356, 17, PARCH, "center", "system-ui,sans-serif", true);
  txt(c, `SCORE ${score(s)}`, 1028, 396, 30, BRASS, "center", "Georgia,serif", true);
  txt(c, "press R to be locked in again", 1028, 442, 14, "rgba(232,220,192,0.7)", "center");
}

export function draw(c, s, view) {
  const t = view.t;
  c.clearRect(0, 0, W, H);
  room(c, s, t);
  bookshelf(c, s); portrait(c, s); desk(c, s, t);
  windowAndClock(c, s, t); ventAndRug(c, s, t);
  door(c, s, t); if (!s.escaped) keypadWall(c, s);
  // vignette for unease
  const v = c.createRadialGradient(640, 340, 380, 640, 340, 820);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.42)");
  c.fillStyle = v; c.fillRect(0, 44, W, 596);
  // hover / keyboard focus / flash outlines
  const outline = (h, color, width) => {
    c.strokeStyle = color; c.lineWidth = width; c.setLineDash([7, 5]);
    rr(c, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10); c.stroke(); c.setLineDash([]);
  };
  const byId = id => HOTSPOTS.find(h => h.id === id);
  if (s.flash && Date.now() < s.flash.until && byId(s.flash.id))
    outline(byId(s.flash.id), s.flash.good ? GREEN : RED, 4);
  const active = view.hover || view.focus;
  if (active && byId(active) && !s.keypadOpen) {
    const h = byId(active); outline(h, SEA, 3);
    c.font = "bold 15px system-ui,sans-serif";
    const w = c.measureText(h.label).width + 24;
    const x = Math.min(Math.max(h.x + h.w / 2 - w / 2, 8), W - w - 8);
    const y = h.y > 150 ? h.y - 42 : h.y + h.h + 10;
    c.fillStyle = "rgba(5,16,20,0.92)"; rr(c, x, y, w, 32, 8); c.fill();
    c.strokeStyle = SEA; c.lineWidth = 2; rr(c, x, y, w, 32, 8); c.stroke();
    txt(c, h.label, x + w / 2, y + 17, 15, PARCH, "center", "system-ui,sans-serif", true);
  }
  hud(c, s);
  // narration strip above the inventory
  c.fillStyle = "rgba(232,220,192,0.96)"; rr(c, 196, 596, 888, 40, 9); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 2; rr(c, 196, 596, 888, 40, 9); c.stroke();
  drawSymbol(c, "moon", 222, 616, 10, "#7a5510");
  const msg = s.message.length > 118 ? s.message.slice(0, 117) + "…" : s.message;
  txt(c, msg, 242, 617, msg.length > 92 ? 14.5 : 16.5, "#2a2114", "left", "Georgia,serif", true);
  inventory(c, s);
  if (s.keypadOpen && !s.escaped) keypadPanel(c, s, view.hoverKey);
  if (s.escaped) endPanel(c, s);
}
