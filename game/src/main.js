// The Night Archivist — input, timing and wiring. Logic lives in state.js,
// art in render.js, sound in audio.js, screenshot states in shots.js.
import { createGame, act, enterDigit, hint, HOTSPOTS } from "./state.js";
import { draw, W, H, KEYPAD_BUTTONS, INV_SLOTS } from "./render.js";
import { ensureAudio, toggleMute, sfx } from "./audio.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const status = document.getElementById("status");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

let s = createGame();
const view = { t: 0, hover: null, focus: null, hoverKey: null };
let focusIdx = -1, lastDrip = 0;
if (shot) applyShot(s, shot);

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
}
addEventListener("resize", resize); resize();

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  return {
    x: (e.clientX - r.left - (r.width - W * scale) / 2) / scale,
    y: (e.clientY - r.top - (r.height - H * scale) / 2) / scale,
  };
}
const hit = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
// Small targets (dials, padlock, keypad) win over the big door/bookshelf.
const ORDER = [...HOTSPOTS].sort((a, b) => a.w * a.h - b.w * b.h);
const hotspotAt = p => ORDER.find(h => hit(p, h))?.id ?? null;

function announce() { status.textContent = s.message; }
function soundFor(before, result) {
  if (s.escaped && !before.escaped) { sfx.creak(); setTimeout(() => sfx.win(), 500); }
  else if ([s.lock1, s.lock2, s.lock3].some((v, i) => v && ![before.lock1, before.lock2, before.lock3][i])) sfx.unlock();
  else if (s.inventory.length > before.inventory.length) sfx.pickup();
  else if (s.mistakes > before.mistakes) sfx.error();
  else if (result === "progress") sfx.pickup();
  else sfx.click();
}
function doAct(id) {
  ensureAudio();
  const before = { ...s, inventory: [...s.inventory] };
  const result = act(s, id);
  soundFor(before, result); announce();
}
function doDigit(d) {
  ensureAudio();
  const before = { ...s, inventory: [...s.inventory] };
  if (d === "⌫") { s.keypad = s.keypad.slice(0, -1); sfx.click(); }
  else { enterDigit(s, d); soundFor(before, "info"); if (s.keypad) sfx.beep(); }
  announce();
}

canvas.addEventListener("pointermove", e => {
  const p = toGame(e);
  view.hover = s.keypadOpen ? null : hotspotAt(p);
  view.hoverKey = s.keypadOpen ? KEYPAD_BUTTONS.find(b => hit(p, b))?.key ?? null : null;
  canvas.style.cursor = view.hover || view.hoverKey ? "pointer" : "default";
});
canvas.addEventListener("pointerdown", e => {
  canvas.focus();
  const p = toGame(e);
  if (s.keypadOpen) {
    const b = KEYPAD_BUTTONS.find(b => hit(p, b));
    if (b) doDigit(b.key); else { s.keypadOpen = false; sfx.click(); }
    return;
  }
  const slot = INV_SLOTS.findIndex(r => hit(p, r));
  if (slot >= 0 && s.inventory[slot]) {
    ensureAudio(); s.selected = s.selected === s.inventory[slot] ? null : s.inventory[slot];
    s.message = s.selected ? `Holding the ${s.selected === "brassKey" ? "brass key" : s.selected}. Now click where it belongs — or just click things; the archivist is practical.`
                           : "Hands empty again.";
    sfx.click(); announce(); return;
  }
  const id = hotspotAt(p);
  if (id) { focusIdx = HOTSPOTS.findIndex(h => h.id === id); view.focus = id; doAct(id); }
});

canvas.addEventListener("keydown", e => {
  const k = e.key;
  if (k === "Tab" || k.startsWith("Arrow")) {
    e.preventDefault(); ensureAudio();
    const dir = k === "ArrowLeft" || k === "ArrowUp" || (k === "Tab" && e.shiftKey) ? -1 : 1;
    focusIdx = (focusIdx + dir + HOTSPOTS.length) % HOTSPOTS.length;
    view.focus = HOTSPOTS[focusIdx].id; view.hover = null;
    s.message = HOTSPOTS[focusIdx].label + " — Enter to examine.";
    sfx.click(); announce();
  } else if (k === "Enter" || k === " ") {
    e.preventDefault();
    if (view.focus) doAct(view.focus);
  } else if (s.keypadOpen && /^[0-9]$/.test(k)) doDigit(k);
  else if (s.keypadOpen && k === "Backspace") doDigit("⌫");
  else if (k === "Escape") { s.keypadOpen = false; }
  else if (k === "h" || k === "H") { ensureAudio(); hint(s); sfx.click(); announce(); }
  else if (k === "r" || k === "R") { s = createGame(); focusIdx = -1; view.focus = null; announce(); }
  else if (k === "m" || k === "M") { ensureAudio(); s.message = toggleMute() ? "Sound off. Only the water." : "Sound on: rain, drips, locks."; announce(); }
  else if (k === "l" || k === "L") { s.lampOn = !s.lampOn; }
});
canvas.focus(); announce();

let last = performance.now();
function frame(now) {
  const dt = Math.min(now - last, 100); last = now;
  view.t = shot ? 42000 : now;                    // frozen, lively frame for screenshots
  if (!shot && !s.escaped) s.elapsed += dt;
  if (!shot && now - lastDrip > 7000 && Math.random() < 0.01) { lastDrip = now; sfx.drip(); }
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#07151a"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  draw(ctx, s, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
