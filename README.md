# Azizx Planner

**English** · [O'zbekcha](README.uz.md) · [Русский](README.ru.md)

A Telegram mini app for to-dos and reminders. You plan the day in the app, and the bot writes to you when it is time.

Live: https://azizx-planner.netlify.app (reminders open only inside Telegram, for the people on the access list)

## What it does

- One line for the whole day: to-dos and reminders in order of time, with a "now" mark
- Overdue to-dos on top, with "Done" and "Move to tomorrow"
- Reminders once, every day, every week, every month, or repeated every few minutes
- Priorities, categories, search, filter and undo
- Uzbek, English and Russian; the bot writes in the language you chose in the app
- Light and dark theme, layouts for phone, tablet and desktop

## How it is built

- `public/`: the page, plain HTML, CSS and JavaScript with no build step. Texts are in `public/i18n.js`
- `netlify/functions/`: the server. `reminders-tick` runs every minute and sends what is due
- Reminders are kept in Netlify Blobs. To-dos stay in the browser of your device
- The server checks the signature Telegram gives to mini apps and answers only people on the access list

## Run your own

1. Create a bot with [@BotFather](https://t.me/BotFather).
2. Import this repository into [Netlify](https://app.netlify.com).
3. Add the environment variables below and deploy.
4. Put your own addresses into the code: `APP_URL` in `netlify/functions/_shared/lib.mjs` and `BOT` in `public/index.html`. Delete the first script of `public/index.html`, it only moves data from an older address.
5. In BotFather, set the menu button of the bot to the address of your site, then send `/start` to the bot.

| Variable | Meaning |
|----------|---------|
| `TELEGRAM_BOT_TOKEN` | token of your bot |
| `TELEGRAM_CHAT_ID` | Telegram ids that may use the app, separated by commas; the first one is the owner |
| `PLANNER_KEY` | optional, a secret for your own scripts, sent in the `x-planner-key` header |
| `GITHUB_USER`, `GITHUB_DAILY_GOAL` | optional, evening reminder when the day has too few GitHub contributions |

## Tests

Run `npm install` and then `npm test`.
