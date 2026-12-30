import { randomUUID } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { json } from "./_shared/lib.mjs";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const body = await req.json();
  if (!body.text || !body.atUTC) return json({ error: "text and atUTC required" }, 400);

  const store = getStore({ name: "reminders", consistency: "strong" });
  const list = (await store.get("all", { type: "json" })) || [];
  const rec = {
    id: randomUUID(),
    text: String(body.text).slice(0, 500),
    nextAt: body.atUTC,
    recurrence: ["once", "daily", "weekly", "monthly", "persist"].includes(body.recurrence) ? body.recurrence : "once",
    enabled: true,
    createdAt: new Date().toISOString(),
    lastFiredAt: null,
    kind: body.kind === "todo" ? "todo" : "reminder",
    todoId: body.todoId || null,
    pri: ["oddiy", "muhim", "shoshilinch"].includes(body.pri) ? body.pri : "oddiy",
    repeatCount: Math.min(100, Math.max(1, parseInt(body.repeatCount, 10) || 5)),
    repeatIntervalSec: Math.min(86400, Math.max(60, parseInt(body.repeatIntervalSec, 10) || 300)),
    firedCount: 0,
  };
  list.push(rec);
  await store.setJSON("all", list);
  return json(rec);
};
