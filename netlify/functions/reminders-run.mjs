import { buildNotifyText, guarded, json, ownerOf, readAll, sendTelegram } from "./_shared/lib.mjs";

export default guarded(async (req, user) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const { id } = await req.json();
  if (!id) return json({ error: "id required" }, 400);

  const rec = (await readAll()).find((r) => r.id === id && ownerOf(r) === user);
  if (!rec) return json({ error: "not found" }, 404);

  const ok = await sendTelegram(user, buildNotifyText(rec) + "\n<i>Sinov xabari, jadval o'zgarmadi</i>");
  return json({ ok });
});
