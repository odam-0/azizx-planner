import { getStore } from "@netlify/blobs";
import { json, sendTelegram, buildNotifyText } from "./_shared/lib.mjs";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const { id } = await req.json();
  if (!id) return json({ error: "id required" }, 400);

  const store = getStore({ name: "reminders", consistency: "strong" });
  const list = (await store.get("all", { type: "json" })) || [];
  const rec = list.find((r) => r.id === id);
  if (!rec) return json({ error: "not found" }, 404);

  const ok = await sendTelegram(buildNotifyText(rec) + "\n<i>(Test)</i>");
  return json({ ok });
};
