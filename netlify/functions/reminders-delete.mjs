import { getStore } from "@netlify/blobs";
import { json } from "./_shared/lib.mjs";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const { id } = await req.json();
  if (!id) return json({ error: "id required" }, 400);

  const store = getStore({ name: "reminders", consistency: "strong" });
  const list = (await store.get("all", { type: "json" })) || [];
  const next = list.filter((r) => r.id !== id);
  await store.setJSON("all", next);
  return json({ ok: true });
};
