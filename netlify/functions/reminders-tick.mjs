import { buildNotifyText, langOf, nextOccurrence, openButton, ownerOf, readAll, sendTelegram, writeAll } from "./_shared/lib.mjs";

export default async () => {
  const list = await readAll();
  const now = new Date();
  let changed = false;

  for (const rec of list) {
    if (!rec.enabled) continue;
    if (new Date(rec.nextAt) > now) continue;

    if (rec.recurrence === "persist") rec.firedCount = (rec.firedCount || 0) + 1;
    try {
      const user = ownerOf(rec), lang = await langOf(user);
      await sendTelegram(user, buildNotifyText(rec, lang), openButton(lang));
    } catch {
      // Telegram could not be reached: leave this one as it was, the next run a minute later tries again
      if (rec.recurrence === "persist") rec.firedCount -= 1;
      continue;
    }
    rec.lastFiredAt = now.toISOString();
    changed = true;

    if (rec.recurrence === "once") {
      rec.enabled = false; rec.pausedAt = now.toISOString();
    } else if (rec.recurrence === "persist") {
      if (rec.firedCount >= (rec.repeatCount || 1)) {
        rec.enabled = false; rec.pausedAt = now.toISOString();
      } else {
        // anchor to "now" (not the stale nextAt) so a delayed tick can't cause a
        // catch-up burst of consecutive sends once it finally runs
        rec.nextAt = new Date(now.getTime() + (rec.repeatIntervalSec || 300) * 1000).toISOString();
      }
    } else {
      rec.nextAt = nextOccurrence(rec.nextAt, rec.recurrence);
    }
  }

  if (changed) await writeAll(list);
  return new Response("ok");
};

export const config = { schedule: "* * * * *" };
