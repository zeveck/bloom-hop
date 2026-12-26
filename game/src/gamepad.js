// Controllers: reading one, and the names and shapes of its buttons.
// What each button does is in main.js ("controller").

// Standard layout: 0 bottom face button (✕ / A), 1 right (○ / B), 2 left (□ / X), 3 top (△ / Y),
// 4 and 5 L1 and R1, 8 Create / View, 9 Options / Menu, 12 to 15 the d-pad.
const DPAD = { 12: 'U', 13: 'D', 14: 'L', 15: 'R' };
const PUSH = 0.5, LET_GO = 0.35; // how far a stick goes to count as a push, and to be let go
const REPEAT_WAIT = 350, REPEAT = 120; // ms, for moving through menus with a direction held

function stickDir(x, y, was) {
  const ax = Math.abs(x), ay = Math.abs(y), len = Math.hypot(x, y);
  if (len < (was ? LET_GO : PUSH)) return null;
  const horizontal = ax > ay;
  const d = horizontal ? (x > 0 ? 'R' : 'L') : (y > 0 ? 'D' : 'U');
  // Near a diagonal, keep the direction already pushed, so one push is never two hops.
  if (was && d !== was && (len < PUSH || Math.max(ax, ay) < 1.7 * Math.min(ax, ay))) return was;
  return d;
}

export class Gamepads {
  constructor() {
    this.id = ''; this.family = 'xbox'; this.standard = true; this.index = null;
    this.connected = false; this.seen = false;
    this.held = []; this.stick = null; this.right = null; this.nextRepeat = 0;
  }
  // The controller in use: the one with a button down or a stick pushed (kept
  // until another is used), else the first. A browser can list one controller
  // twice, with only one of the two ever changing, so "the first" alone may be
  // a copy that never moves.
  first() {
    let pads = [];
    try { pads = navigator.getGamepads?.() || []; } catch { /* not allowed here */ }
    const live = [...pads].filter(p => p && p.connected);
    if (!live.length) return null;
    // A stick counts when it moves, not where it rests (one can rest off-centre).
    const last = this.lastAxes || (this.lastAxes = {});
    const busy = live.find(p => p.buttons.some(b => b.pressed) ||
      p.axes.some((a, i) => Math.abs(a - (last[p.index]?.[i] ?? a)) > 0.5));
    for (const p of live) last[p.index] = [...p.axes];
    if (busy) this.index = busy.index;
    return live.find(p => p.index === this.index) || live[0];
  }
  setId(id) {
    this.id = id;
    // Xbox first: "Xbox Wireless Controller" also has PlayStation's "wireless controller" in it.
    this.family = /045e|xbox|xinput/i.test(id) ? 'xbox'
      : /057e|pro controller|joy-con/i.test(id) ? 'nintendo'
      : /054c|dualsense|dualshock|playstation|wireless controller/i.test(id) ? 'ps' : 'xbox';
  }
  // Once a frame. What's new since the last one:
  // { pressed: [button], dirs: [direction], repeat: direction, flick: direction, used, lost }
  poll(ms) {
    const out = { pressed: [], dirs: [], repeat: null, flick: null, used: false, lost: false };
    const p = this.first();
    if (!p) {
      out.lost = this.connected;
      this.connected = false;
      return out;
    }
    const fresh = !this.connected;
    this.connected = true;
    if (p.id !== this.id) this.setId(p.id);
    this.standard = p.mapping === 'standard';
    const held = p.buttons.map(b => b.pressed);
    const ax = i => p.axes[i] || 0;
    const stick = stickDir(ax(0), ax(1), fresh ? null : this.stick);
    const right = stickDir(ax(2), ax(3), fresh ? null : this.right);
    if (fresh) {
      // The press that shows the browser a controller only says "I'm here": it doesn't do anything else.
      out.used = held.some(Boolean);
    } else {
      held.forEach((h, i) => {
        if (!h || this.held[i]) return;
        out.used = true;
        if (DPAD[i]) out.dirs.push(DPAD[i]); else out.pressed.push(i);
      });
      if (stick && stick !== this.stick) out.dirs.push(stick);
      if (right && right !== this.right) out.flick = right;
      const down = DPAD[[12, 13, 14, 15].find(i => held[i])] || stick;
      if (out.dirs.length) this.nextRepeat = ms + REPEAT_WAIT;
      else if (down && ms >= this.nextRepeat) { out.repeat = down; this.nextRepeat = ms + REPEAT; }
      if (out.dirs.length || out.flick) out.used = true;
    }
    this.held = held; this.stick = stick; this.right = right;
    if (out.used) this.seen = true;
    return out;
  }
}

// ---------- button names and shapes ----------
const NAMES = {
  ps: { r1: 'R1', options: 'Options', create: 'Create' },
  xbox: { bottom: 'A', right: 'B', left: 'X', top: 'Y', r1: 'RB', options: 'Menu', create: 'View' },
  nintendo: { bottom: 'B', right: 'A', left: 'Y', top: 'X', r1: 'R', options: '+', create: '−' },
};
const ROUND = ['bottom', 'right', 'left', 'top'];
const INK = '#2d3a1e', CREAM = '#fff4dc';

// How wide a button is drawn, for a radius r.
export function glyphWidth(ctx, family, pos, r, font) {
  if (ROUND.includes(pos)) return r * 2;
  ctx.save();
  ctx.font = `600 ${r * 1.2}px ${font}`;
  const w = Math.max(r * 2, ctx.measureText(NAMES[family][pos]).width + r * 1.1);
  ctx.restore();
  return w;
}
// One button, centred on x, y. PlayStation's symbols are drawn as shapes: fonts often lack them.
export function drawGlyph(ctx, family, pos, x, y, r, font) {
  const w = glyphWidth(ctx, family, pos, r, font);
  ctx.save();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;
  ctx.beginPath();
  if (w <= r * 2) ctx.arc(x, y, r, 0, Math.PI * 2);
  else { ctx.arc(x - w / 2 + r, y, r, Math.PI / 2, Math.PI * 1.5); ctx.arc(x + w / 2 - r, y, r, -Math.PI / 2, Math.PI / 2); ctx.closePath(); }
  ctx.fillStyle = INK; ctx.fill();
  ctx.strokeStyle = CREAM; ctx.lineWidth = Math.max(1, r * 0.12); ctx.stroke();
  const name = NAMES[family][pos];
  if (name) {
    ctx.font = `600 ${r * 1.2}px ${font}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = CREAM;
    ctx.fillText(name, x, y + r * 0.08);
  } else {
    ctx.lineWidth = Math.max(1.5, r * 0.2); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const k = r * 0.42;
    ctx.beginPath();
    if (pos === 'bottom') { ctx.moveTo(x - k, y - k); ctx.lineTo(x + k, y + k); ctx.moveTo(x + k, y - k); ctx.lineTo(x - k, y + k); }
    else if (pos === 'right') ctx.arc(x, y, r * 0.5, 0, Math.PI * 2);
    else if (pos === 'left') ctx.rect(x - k, y - k, k * 2, k * 2);
    else { ctx.moveTo(x, y - r * 0.55); ctx.lineTo(x + r * 0.52, y + r * 0.36); ctx.lineTo(x - r * 0.52, y + r * 0.36); ctx.closePath(); }
    ctx.stroke();
  }
  ctx.restore();
}
