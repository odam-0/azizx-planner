import { getStore } from "@netlify/blobs";
import { json } from "./_shared/lib.mjs";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const { id, patch } = await req.json();
  if (!id || !patch) return json({ error: "id and patch required" }, 400);

  const store = getStore({ name: "reminders", consistency: "strong" });
  const list = (await store.get("all", { type: "json" })) || [];
  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) return json({ error: "not found" }, 404);

  const allowed = ["text", "nextAt", "recurrence", "enabled", "pri", "repeatCount", "repeatIntervalSec", "firedCount"];
  if ("enabled" in patch && patch.enabled) list[idx].firedCount = 0;
  for (const k of allowed) {
    if (k in patch) list[idx][k] = patch[k];
  }
  await store.setJSON("all", list);
  return json(list[idx]);
};
