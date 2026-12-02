// Workout picking. One move per slot, in slot order; a slot avoids the move
// it had in the previous workout whenever it has another option.

export function buildWorkout(all, slots, previous = [], rand = Math.random) {
  const out = [];
  for (const slot of slots) {
    const options = all.filter((e) => e.slot === slot);
    if (!options.length) continue;
    const fresh = options.filter((e) => !previous.includes(e.id));
    const pool = fresh.length ? fresh : options;
    out.push(pool[Math.floor(rand() * pool.length)].id);
  }
  return out;
}
