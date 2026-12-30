import { guarded, json, ownerOf, readAll, writeAll } from "./_shared/lib.mjs";

export default guarded(async (req, user) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const { id } = await req.json();
  if (!id) return json({ error: "id required" }, 400);

  const list = await readAll();
  const next = list.filter((r) => r.id !== id || ownerOf(r) !== user);
  if (next.length !== list.length) await writeAll(next);
  return json({ ok: true });
});
