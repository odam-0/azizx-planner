import { guarded, json, ownerOf, readAll } from "./_shared/lib.mjs";

export default guarded(async (req, user) => {
  const list = (await readAll()).filter((r) => r.kind !== "todo" && ownerOf(r) === user);
  list.sort((a, b) => new Date(a.nextAt) - new Date(b.nextAt));
  return json(list);
});
