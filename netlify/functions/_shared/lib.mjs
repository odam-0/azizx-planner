export async function sendTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
  });
  return res.ok;
}

export function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const PRI_DOT = { oddiy: "🟢", muhim: "🟡", shoshilinch: "🔴" };

export function buildNotifyText(rec) {
  const dot = PRI_DOT[rec.pri] || PRI_DOT.oddiy;
  const label = rec.kind === "todo" ? "To do" : "Reminder";
  let msg = `${dot} <b>${label}</b>\n${escapeHtml(rec.text)}`;
  if (rec.recurrence === "persist") {
    const n = rec.firedCount || 1;
    const total = rec.repeatCount || 1;
    const min = Math.max(1, Math.round((rec.repeatIntervalSec || 300) / 60));
    msg += `\n<i>${n}/${total} — har ${min} daqiqada qaytadi</i>`;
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
    headers: { "content-type": "application/json" },
  });
}
