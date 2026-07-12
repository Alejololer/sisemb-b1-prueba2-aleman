'use strict';
const assert = require('assert');

// Mirror of motor_fn logic — keep in sync with flows.json
function motor(s, payload) {
  const G=9.81, DT=0.05, ALPHA=0.9, ZUPT=0.3, SCALE=50, CLAMP=150;
  if (payload === 'reset') return { s: null, out: null };
  const {x, y, z} = payload;
  s = s || {hx:0, hy:0, vx:0, vy:0, px:0, py:0, rx:x, ry:y};
  const mag = Math.sqrt(x*x + y*y + z*z);
  if (Math.abs(mag - G) < ZUPT) {
    s.vx = 0; s.vy = 0;
  } else {
    const fx = ALPHA * (s.hx + x - s.rx);
    const fy = ALPHA * (s.hy + y - s.ry);
    s.hx = fx; s.hy = fy;
    s.vx = Math.max(-5, Math.min(5, s.vx + fx * DT));
    s.vy = Math.max(-5, Math.min(5, s.vy + fy * DT));
    s.px = Math.max(-CLAMP, Math.min(CLAMP, s.px + s.vx * DT * SCALE));
    s.py = Math.max(-CLAMP, Math.min(CLAMP, s.py + s.vy * DT * SCALE));
  }
  s.rx = x; s.ry = y;
  return { s, out: {
    tx: Math.round(s.px), ty: Math.round(s.py),
    angle: Math.round(Math.atan2(y, x) * 180 / Math.PI),
    still: Math.abs(mag - G) < ZUPT
  }};
}

// ZUPT: stationary device keeps velocity at zero
let s = null;
for (let i = 0; i < 10; i++) ({ s } = motor(s, {x:0, y:0, z:9.81}));
assert.strictEqual(s.vx, 0, 'ZUPT: vx=0 when still');
assert.strictEqual(s.vy, 0, 'ZUPT: vy=0 when still');

// Movement: step change in x displaces pointer
s = null;
let out;
for (let i = 0; i < 5; i++)  ({ s } = motor(s, {x:0, y:0, z:9.81})); // ZUPT baseline
for (let i = 0; i < 30; i++) ({ s, out } = motor(s, {x:5, y:0, z:9.81})); // step
assert.ok(out.tx !== 0, 'Movement: pointer displaces on acceleration step');

// Clamp: extreme input stays within bounds
s = null;
for (let i = 0; i < 100; i++) ({ s, out } = motor(s, {x:100, y:100, z:0}));
assert.ok(Math.abs(out.tx) <= 150 && Math.abs(out.ty) <= 150, 'Clamp: position within ±150px');

// Reset: clears state
const { s: after } = motor(s, 'reset');
assert.strictEqual(after, null, 'Reset: state cleared');

console.log('All tests passed');
