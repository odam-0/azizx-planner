import { createHmac, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";

const APP_URL = "https://azizx-planner.netlify.app/";
const MAX_LOGIN_AGE_SEC = 3 * 24 * 3600;

// TELEGRAM_CHAT_ID is a comma-separated list of the people who may use the app; the first one is the owner
export function allowedIds() {
  return (process.env.TELEGRAM_CHAT_ID || "").split(",").map((id) => id.trim()).filter(Boolean);
}
export const defaultChatId = () => allowedIds()[0] || null;
export const ownerOf = (rec) => rec.ownerId || defaultChatId();

function same(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

// Telegram signs the data it gives to a mini app with the bot token, so a valid signature proves who opened it
function telegramUser(initData) {
  const p = new URLSearchParams(initData);
  const hash = p.get("hash");
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!hash || !token) return null;
  p.delete("hash");
  const check = [...p].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  const key = createHmac("sha256", "WebAppData").update(token).digest();
  if (!same(createHmac("sha256", key).update(check).digest("hex"), hash)) return null;
  const age = Date.now() / 1000 - Number(p.get("auth_date"));
  if (!(age < MAX_LOGIN_AGE_SEC)) return null;
  try { return String(JSON.parse(p.get("user")).id); } catch { return null; }
}

// Wraps a function so that it only runs for an allowed person: handler(req, userId)
export function guarded(handler) {
  return async (req) => {
    let user = null;
    const key = req.headers.get("x-planner-key"), initData = req.headers.get("x-telegram-init-data");
    if (key && process.env.PLANNER_KEY && same(key, process.env.PLANNER_KEY)) user = defaultChatId();
    else if (initData) user = telegramUser(initData);
    if (!user) return json({ error: "login required" }, 401);
    if (!allowedIds().includes(user)) return json({ error: "not allowed" }, 403);
    return handler(req, user);
  };
}

const store = () => getStore({ name: "reminders", consistency: "strong" });
export const readAll = async () => (await store().get("all", { type: "json" })) || [];
export const writeAll = (list) => store().setJSON("all", list);
export const isDate = (v) => typeof v === "string" && !Number.isNaN(Date.parse(v));
export const clampInt = (v, min, max, fallback) => Math.min(max, Math.max(min, parseInt(v, 10) || fallback));
export const RECURRENCES = ["once", "daily", "weekly", "monthly", "persist"];
export const PRIORITIES = ["oddiy", "muhim", "shoshilinch"];

// The texts of the bot, in the language each person chose in the app
const TEXTS = {
  uz: {
    open: "Azizx Planner'ni ochish", todo: "Vazifa", reminder: "Eslatma", muhim: "🟡 Muhim", shoshilinch: "🔴 Shoshilinch",
    progress: (n, total, min) => `${total} tadan ${n} tasi, har ${min} daqiqada keladi`, test: "Sinov xabari, jadval o'zgarmadi",
  },
  en: {
    open: "Open Azizx Planner", todo: "To-do", reminder: "Reminder", muhim: "🟡 Important", shoshilinch: "🔴 Urgent",
    progress: (n, total, min) => `${n} of ${total}, every ${min} min`, test: "Test message, the schedule did not change",
  },
  ru: {
    open: "Открыть Azizx Planner", todo: "Задача", reminder: "Напоминание", muhim: "🟡 Важно", shoshilinch: "🔴 Срочно",
    progress: (n, total, min) => `${n} из ${total}, каждые ${min} мин`, test: "Пробное сообщение, расписание не изменилось",
  },
};
export const isLang = (v) => Object.hasOwn(TEXTS, v);
const langStore = () => getStore({ name: "languages", consistency: "strong" });
export const saveLang = (user, lang) => langStore().set(user, lang);
// A message in the wrong language is better than no message, so a failed read falls back to Uzbek
export async function langOf(user) {
  try { const v = await langStore().get(user); return isLang(v) ? v : "uz"; } catch { return "uz"; }
}
export const textsOf = (lang) => TEXTS[lang];
export const openButton = (lang) => ({ text: TEXTS[lang].open, web_app: { url: APP_URL } });

export async function sendTelegram(chatId, text, button) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId, text, parse_mode: "HTML",
      reply_markup: { inline_keyboard: [[button]] },
    }),
  });
  return res.ok;
}

export function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function buildNotifyText(rec, lang) {
  const t = TEXTS[lang], kind = rec.kind === "todo" ? t.todo : t.reminder, pri = rec.pri === "oddiy" ? null : t[rec.pri];
  let msg = `${pri ? `${pri}: ${kind.toLowerCase()}` : `🔔 ${kind}`}\n<b>${escapeHtml(rec.text)}</b>`;
  if (rec.recurrence === "persist") {
    const n = rec.firedCount || 0, total = rec.repeatCount || 1;
    const min = Math.max(1, Math.round((rec.repeatIntervalSec || 300) / 60));
    msg += `\n${t.progress(n, total, min)}`;
  }
  return msg;
}

export function nextOccurrence(fromISO, recurrence) {
  const d = new Date(fromISO);
  if (recurrence === "daily") d.setUTCDate(d.getUTCDate() + 1);
  else if (recurrence === "weekly") d.setUTCDate(d.getUTCDate() + 7);
  else if (recurrence === "monthly") {
    const day = d.getUTCDate();
    d.setUTCMonth(d.getUTCMonth() + 1);
    // a shorter month has no such day: use its last day, do not skip the month
    if (d.getUTCDate() !== day) d.setUTCDate(0);
  }
  return d.toISOString();
}

export function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}
