# Date invite 💌

Cute static page to ask her out again (Utrecht edition). Deploy with **GitHub Pages**.

## Run locally

Open `index.html` in a browser, or:

```bash
npx serve .
```

## Telegram setup

1. Message [@BotFather](https://t.me/BotFather) → `/newbot` → copy the **bot token**
2. Open your bot and tap **Start**
3. Get your **chat id** via [@userinfobot](https://t.me/userinfobot), or visit:
   `https://api.telegram.org/bot<TOKEN>/getUpdates`
4. Paste both into `config.js`:

```js
telegramBotToken: "YOUR_TOKEN",
telegramChatId: "YOUR_CHAT_ID",
```

She only sees a success screen — not that it went to Telegram.

## GitHub Pages

1. Create a repo, push this folder
2. Settings → Pages → Deploy from branch `main` / `/` (root)
3. Share the Pages URL with her

## Customize

- Movie titles: `config.js` → `movies`
- Copy / vibe: `index.html`
