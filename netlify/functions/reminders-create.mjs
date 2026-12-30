import { randomUUID } from "node:crypto";
import { PRIORITIES, RECURRENCES, clampInt, guarded, isDate, json, readAll, writeAll } from "./_shared/lib.mjs";

export default guarded(async (req, user) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const body = await req.json();
  if (!body.text || !isDate(body.atUTC)) return json({ error: "text and atUTC required" }, 400);

  const list = await readAll();
  const rec = {
    id: randomUUID(),
    text: String(body.text).slice(0, 500),
    nextAt: body.atUTC,
    recurrence: RECURRENCES.includes(body.recurrence) ? body.recurrence : "once",
    enabled: true,
    createdAt: new Date().toISOString(),
    lastFiredAt: null,
    kind: body.kind === "todo" ? "todo" : "reminder",
    todoId: body.todoId || null,
    pri: PRIORITIES.includes(body.pri) ? body.pri : "oddiy",
    repeatCount: clampInt(body.repeatCount, 1, 100, 5),
    repeatIntervalSec: clampInt(body.repeatIntervalSec, 60, 86400, 300),
    firedCount: 0,
    ownerId: user,
  };
  list.push(rec);
  await writeAll(list);
  return json(rec);
});
