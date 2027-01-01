# Azizx Planner

[English](README.md) · **O'zbekcha** · [Русский](README.ru.md)

Vazifa va eslatmalar uchun Telegram mini ilova. Kunni ilovada rejalaysiz, vaqti kelganda bot o'zi yozadi.

Jonli: https://azizx-planner.netlify.app (eslatmalar faqat Telegram ichida, ruxsat berilgan odamlarga ochiladi)

## Nima qila oladi

- Butun kun bitta chiziqda: vazifa va eslatmalar vaqt bo'yicha, "hozir" belgisi bilan
- Kechikkan vazifalar tepada, "Bajarildi" va "Ertaga o'tkazish" tugmalari bilan
- Eslatma bir marta, har kuni, har hafta, har oy yoki har necha daqiqada takrorlanadi
- Muhimlik, kategoriya, qidiruv, filtr va bekor qilish
- O'zbekcha, inglizcha va ruscha; bot ham ilovada tanlangan tilda yozadi
- Yorug' va qorong'i mavzu; telefon, planshet va kompyuter ko'rinishi

## Qanday qurilgan

- `public/`: sahifa, oddiy HTML, CSS va JavaScript. Matnlar `public/i18n.js` ichida
- `netlify/functions/`: server. `reminders-tick` har daqiqada ishlab, vaqti kelganini yuboradi
- Eslatmalar Netlify Blobs'da, vazifalar esa qurilmangiz brauzerida saqlanadi
- Server Telegram imzosini tekshiradi va faqat ruxsat ro'yxatidagilarga javob beradi

## O'zingizga o'rnatish

1. [@BotFather](https://t.me/BotFather)'da bot oching.
2. Shu repo'ni [Netlify](https://app.netlify.com)'ga ulang.
3. Pastdagi o'zgaruvchilarni kiriting va deploy qiling.
4. Kodga o'z manzillaringizni yozing: `netlify/functions/_shared/lib.mjs` da `APP_URL`, `public/index.html` da `BOT`. `public/index.html` dagi birinchi skriptni o'chiring, u faqat eski manzildan ma'lumot ko'chiradi.
5. BotFather'da bot menyu tugmasiga saytingiz manzilini qo'ying va botga `/start` yozing.

| O'zgaruvchi | Ma'nosi |
|-------------|---------|
| `TELEGRAM_BOT_TOKEN` | botingiz tokeni |
| `TELEGRAM_CHAT_ID` | ilovadan foydalana oladigan Telegram id'lar, vergul bilan; birinchisi egasi |
| `PLANNER_KEY` | ixtiyoriy, o'z skriptlaringiz uchun maxfiy kalit, `x-planner-key` sarlavhasida yuboriladi |
| `GITHUB_USER`, `GITHUB_DAILY_GOAL` | ixtiyoriy, GitHub contribution kam bo'lsa kechqurun eslatadi |
