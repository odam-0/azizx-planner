import { defaultChatId, langOf, sendTelegram } from "./_shared/lib.mjs";

// Reminds the owner in the evening when today's public GitHub contributions are below the daily goal; silent otherwise.
// Works only when GITHUB_USER is set. Days are counted in Tashkent time (UTC+5).
const TEXTS = {
  uz: {
    left: (h, m) => (h ? `${h} soat` : `${m} daqiqa`), open: "GitHub'ni ochish",
    failed: "Bugungi contributionlarni tekshirib bo'lmadi. O'zing qarab qo'y.",
    short: (n, goal, left) => [`GitHub: bugun ${n}/${goal}`, `Yana ${goal - n} ta contribution kerak. Kun tugashiga ${left} qoldi.`],
  },
  en: {
    left: (h, m) => (h ? `${h} h` : `${m} min`), open: "Open GitHub",
    failed: "Could not check today's contributions. Please look yourself.",
    short: (n, goal, left) => [`GitHub: ${n}/${goal} today`, `Contributions still needed: ${goal - n}. Time left today: ${left}.`],
  },
  ru: {
    left: (h, m) => (h ? `${h} ч` : `${m} мин`), open: "Открыть GitHub",
    failed: "Не удалось проверить сегодняшние contributions. Проверьте сами.",
    short: (n, goal, left) => [`GitHub: сегодня ${n}/${goal}`, `Нужно ещё contributions: ${goal - n}. До конца дня: ${left}.`],
  },
};
const TZ_MS = 5 * 3600 * 1000;

export function countFor(html, day) {
  const cells = html.match(/<td[^>]*data-date=[^>]*>/g);
  if (!cells) return null;
  const cell = cells.find((c) => c.includes(`data-date="${day}"`));
  if (!cell) return 0;
  const id = cell.match(/\bid="([^"]+)"/)?.[1];
  const tip = [...html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contribution/g)].find((m) => m[1] === id);
  return tip ? (tip[2] === "No" ? 0 : Number(tip[2].replace(/,/g, ""))) : null;
}

export default async () => {
  const user = process.env.GITHUB_USER, goal = Number(process.env.GITHUB_DAILY_GOAL) || 20;
  if (!user) return new Response("off");
  const now = new Date(Date.now() + TZ_MS), day = now.toISOString().slice(0, 10);
  let n = null;
  try {
    const res = await fetch(`https://github.com/users/${encodeURIComponent(user)}/contributions`, { headers: { "user-agent": "azizx-planner" } });
    if (res.ok) n = countFor(await res.text(), day);
  } catch { /* reported below as "could not check" */ }
  if (n !== null && n >= goal) return new Response("done");

  const min = 24 * 60 - (now.getUTCHours() * 60 + now.getUTCMinutes());
  const t = TEXTS[await langOf(defaultChatId())], left = t.left(Math.floor(min / 60), min);
  const text = n === null
    ? `⚠️ <b>GitHub</b>\n${t.failed}`
    : `${min <= 60 ? "🔴" : "🟡"} <b>${t.short(n, goal, left)[0]}</b>\n${t.short(n, goal, left)[1]}`;
  await sendTelegram(defaultChatId(), text, { text: t.open, url: `https://github.com/${user}` });
  return new Response("reminded");
};

// 18:00, 21:00 and 23:00 in Tashkent
export const config = { schedule: "0 13,16,18 * * *" };
