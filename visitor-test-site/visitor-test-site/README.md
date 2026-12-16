# Visitor Test Site

A tiny 3-page site that sends you a Telegram alert whenever a page is opened,
plus a contact form whose entries also arrive in Telegram.

## Run it in VS Code

1. **File → Open Folder…** and choose this `visitor-test-site` folder (the one with `index.html` in it).
2. Copy `.env.example`, rename the copy to `.env`, and put in your Telegram bot token and chat ID.
3. Open the terminal (Ctrl + `) and run, once:
   ```
   npm install -g netlify-cli
   ```
4. Start the site:
   ```
   netlify dev
   ```
5. Open **http://localhost:8888**. The "Tracker status" box tells you whether the alert was sent.

## Pages

- `index.html` has a **Send a test alert now** button.
- `about.html` sends a normal visit alert.
- `contact.html` has a form; name, email and message are added to the alert.

## Put it online

Push the folder to GitHub and import it in Netlify (or run `netlify deploy --prod`).
Then add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` under
**Site configuration → Environment variables** and redeploy.

## Tips

- One alert per page per tab; open a new tab or incognito window to trigger another.
- `?notrack=1` turns alerts off for your own browser; `?notrack=0` turns them back on.
- Add `?ref=name` to a link you share, and the tag appears in the alert.
