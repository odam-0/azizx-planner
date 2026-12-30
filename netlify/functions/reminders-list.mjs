import { getStore } from "@netlify/blobs";
import { json } from "./_shared/lib.mjs";

export default async () => {
  const store = getStore({ name: "reminders", consistency: "strong" });
  const list = (await store.get("all", { type: "json" })) || [];
  const visible = list.filter((r) => r.kind !== "todo");
  visible.sort((a, b) => new Date(a.nextAt) - new Date(b.nextAt));
  return json(visible);
};
