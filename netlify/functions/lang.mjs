import { guarded, isLang, json, saveLang } from "./_shared/lib.mjs";

// The app tells which language the person chose, so that the bot writes in it too
export default guarded(async (req, user) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const { lang } = await req.json();
  if (!isLang(lang)) return json({ error: "unknown language" }, 400);
  await saveLang(user, lang);
  return json({ ok: true });
});
