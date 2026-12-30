import { PRIORITIES, RECURRENCES, clampInt, guarded, isDate, json, ownerOf, readAll, writeAll } from "./_shared/lib.mjs";

// each field that may change, with the check its new value has to pass
const FIELDS = {
  text: (v) => String(v).slice(0, 500) || undefined,
  nextAt: (v) => (isDate(v) ? v : undefined),
  recurrence: (v) => (RECURRENCES.includes(v) ? v : undefined),
  enabled: (v) => Boolean(v),
  pri: (v) => (PRIORITIES.includes(v) ? v : undefined),
  repeatCount: (v) => clampInt(v, 1, 100, 5),
  repeatIntervalSec: (v) => clampInt(v, 60, 86400, 300),
  firedCount: (v) => clampInt(v, 0, 100, 0),
};

export default guarded(async (req, user) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const { id, patch } = await req.json();
  if (!id || !patch) return json({ error: "id and patch required" }, 400);

  const list = await readAll();
  const rec = list.find((r) => r.id === id && ownerOf(r) === user);
  if (!rec) return json({ error: "not found" }, 404);

  if (patch.enabled === true) { rec.firedCount = 0; rec.pausedAt = null; }
  if (patch.enabled === false && rec.enabled) rec.pausedAt = new Date().toISOString();
  for (const k of Object.keys(FIELDS)) {
    const v = k in patch ? FIELDS[k](patch[k]) : undefined;
    if (v !== undefined) rec[k] = v;
  }
  await writeAll(list);
  return json(rec);
});
