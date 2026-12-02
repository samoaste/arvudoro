// npm test — workout picking and catalog sanity
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorkout } from '../src/frontend/rotation.js';
import { EXERCISES, SLOTS } from '../src/frontend/exercises.js';

test('catalog entries are complete', () => {
  const ids = new Set();
  for (const e of EXERCISES) {
    assert.ok(!ids.has(e.id), `duplicate id ${e.id}`); ids.add(e.id);
    assert.ok(SLOTS.includes(e.slot), `${e.id}: unknown slot ${e.slot}`);
    assert.ok(e.name.en && e.name.pt, e.id);
    assert.ok(e.cues.en.length > 0 && e.cues.en.length <= 3, e.id);
    assert.equal(e.cues.en.length, e.cues.pt.length, e.id);
    assert.ok(Number.isInteger(e.amount) && e.amount > 0, e.id);
    assert.ok([undefined, 'R', '2'].includes(e.hold), e.id);
    assert.ok(e.frames.length >= 2, e.id);
  }
  for (const s of SLOTS) {
    assert.ok(EXERCISES.filter((e) => e.slot === s).length >= 2, `slot ${s} needs at least two variations`);
  }
});

test('a workout has one move per slot, in order', () => {
  for (let i = 0; i < 200; i++) {
    const ids = buildWorkout(EXERCISES, SLOTS);
    assert.equal(ids.length, SLOTS.length);
    ids.forEach((id, k) => assert.equal(EXERCISES.find((e) => e.id === id).slot, SLOTS[k]));
  }
});

test('consecutive workouts change every slot', () => {
  let prev = buildWorkout(EXERCISES, SLOTS);
  for (let i = 0; i < 200; i++) {
    const next = buildWorkout(EXERCISES, SLOTS, prev);
    next.forEach((id, k) => assert.notEqual(id, prev[k], `slot ${SLOTS[k]} repeated ${id}`));
    prev = next;
  }
});

test('single-option slots repeat instead of failing', () => {
  const pool = EXERCISES.filter((e) => e.id === 'pushup' || e.slot === 'row');
  const prev = ['pushup'];
  const ids = buildWorkout(pool, ['row', 'push'], prev);
  assert.equal(ids.length, 2);
  assert.equal(ids[1], 'pushup');
  assert.deepEqual(buildWorkout([], SLOTS), []);
});
