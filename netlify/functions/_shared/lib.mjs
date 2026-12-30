import { createHmac, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";

const APP_URL = "https://azizx-nazorat.netlify.app/";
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
    const key = req.headers.get("x-nazorat-key"), initData = req.headers.get("x-telegram-init-data");
    if (key && process.env.NAZORAT_KEY && same(key, process.env.NAZORAT_KEY)) user = defaultChatId();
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

const OPEN_APP = { text: "Nazoratni ochish", web_app: { url: APP_URL } };

export async function sendTelegram(chatId, text, button = OPEN_APP) {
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

const PRI_LABEL = { muhim: "🟡 Muhim ", shoshilinch: "🔴 Shoshilinch " };

export function buildNotifyText(rec) {
  const kind = rec.kind === "todo" ? "vazifa" : "eslatma", pri = PRI_LABEL[rec.pri];
  let msg = `${pri ? pri + kind : "🔔 " + kind[0].toUpperCase() + kind.slice(1)}\n<b>${escapeHtml(rec.text)}</b>`;
  if (rec.recurrence === "persist") {
    const n = rec.firedCount || 0, total = rec.repeatCount || 1;
    const min = Math.max(1, Math.round((rec.repeatIntervalSec || 300) / 60));
    msg += `\n${total} tadan ${n} tasi, har ${min} daqiqada keladi`;
  }
  return msg;
}

export function nextOccurrence(fromISO, recurrence) {
  const d = new Date(fromISO);
  if (recurrence === "daily") d.setUTCDate(d.getUTCDate() + 1);
  else if (recurrence === "weekly") d.setUTCDate(d.getUTCDate() + 7);
  else if (recurrence === "monthly") d.setUTCMonth(d.getUTCMonth() + 1);
  return d.toISOString();
}

export function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}
