import { buildNotifyText, guarded, json, langOf, openButton, ownerOf, readAll, sendTelegram, textsOf } from "./_shared/lib.mjs";

export default guarded(async (req, user) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const { id } = await req.json();
  if (!id) return json({ error: "id required" }, 400);

  const rec = (await readAll()).find((r) => r.id === id && ownerOf(r) === user);
  if (!rec) return json({ error: "not found" }, 404);

  const lang = await langOf(user);
  const ok = await sendTelegram(user, `${buildNotifyText(rec, lang)}\n<i>${textsOf(lang).test}</i>`, openButton(lang));
  return json({ ok });
});
