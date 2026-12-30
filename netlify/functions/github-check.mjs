import { defaultChatId, sendTelegram } from "./_shared/lib.mjs";

// Reminds the owner in the evening when today's public GitHub contributions are below the daily goal; silent otherwise.
// Works only when GITHUB_USER is set. Days are counted in Tashkent time (UTC+5).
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
  const user = process.env.GITHUB_USER, goal = Number(process.env.GITHUB_DAILY_GOAL) || 8;
  if (!user) return new Response("off");
  const now = new Date(Date.now() + TZ_MS), day = now.toISOString().slice(0, 10);
  let n = null;
  try {
    const res = await fetch(`https://github.com/users/${encodeURIComponent(user)}/contributions`, { headers: { "user-agent": "nazorat" } });
    if (res.ok) n = countFor(await res.text(), day);
  } catch { /* reported below as "could not check" */ }
  if (n !== null && n >= goal) return new Response("done");

  const min = 24 * 60 - (now.getUTCHours() * 60 + now.getUTCMinutes());
  const left = min >= 60 ? `${Math.floor(min / 60)} soat` : `${min} daqiqa`;
  const text = n === null
    ? "⚠️ <b>GitHub</b>\nBugungi contributionlarni tekshirib bo'lmadi. O'zing qarab qo'y."
    : `${min <= 60 ? "🔴" : "🟡"} <b>GitHub: bugun ${n}/${goal}</b>\nYana ${goal - n} ta contribution kerak. Kun tugashiga ${left} qoldi.`;
  await sendTelegram(defaultChatId(), text, { text: "GitHub'ni ochish", url: `https://github.com/${user}` });
  return new Response("reminded");
};

// 18:00, 21:00 and 23:00 in Tashkent
export const config = { schedule: "0 13,16,18 * * *" };
