import { getStore } from "@netlify/blobs";
import { sendTelegram, nextOccurrence, buildNotifyText } from "./_shared/lib.mjs";

export default async () => {
  const store = getStore({ name: "reminders", consistency: "strong" });
  const list = (await store.get("all", { type: "json" })) || [];
  const now = new Date();
  let changed = false;

  for (const rec of list) {
    if (!rec.enabled) continue;
    if (new Date(rec.nextAt) > now) continue;

    if (rec.recurrence === "persist") rec.firedCount = (rec.firedCount || 0) + 1;
    await sendTelegram(buildNotifyText(rec));
    rec.lastFiredAt = now.toISOString();
    changed = true;

    if (rec.recurrence === "once") {
      rec.enabled = false;
    } else if (rec.recurrence === "persist") {
      if (rec.firedCount >= (rec.repeatCount || 1)) {
        rec.enabled = false;
      } else {
        // anchor to "now" (not the stale nextAt) so a delayed tick can't cause a
        // catch-up burst of consecutive sends once it finally runs
        rec.nextAt = new Date(now.getTime() + (rec.repeatIntervalSec || 300) * 1000).toISOString();
      }
    } else {
      rec.nextAt = nextOccurrence(rec.nextAt, rec.recurrence);
    }
  }

  if (changed) await store.setJSON("all", list);
  return new Response("ok");
};

export const config = { schedule: "* * * * *" };
