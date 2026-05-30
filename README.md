# CodeBot — Coding Assistant AI

An AI-powered coding assistant chatbot built with vanilla HTML, CSS, and JavaScript. Uses the Anthropic Claude API to answer coding questions, debug code, explain concepts, and more.

![CodeBot Screenshot](screenshot.png)

## Features

- Write functions and boilerplate code in any language
- Debug errors with root-cause explanations
- Code review with actionable feedback
- Explain complex concepts simply
- Convert code between languages
- Syntax-highlighted code blocks with copy button
- Responsive sidebar with capabilities overview
- Full conversation memory within a session

## Tech Stack

- Pure HTML / CSS / JavaScript (no framework)
- [Anthropic Claude API](https://www.anthropic.com) — `claude-sonnet-4-20250514`
- [Highlight.js](https://highlightjs.org) — syntax highlighting

## Project Structure

```
coding-assistant-bot/
├── index.html        # Main app shell
├── src/
│   ├── style.css     # All styles
│   └── app.js        # Chat logic + API calls
└── README.md
```

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/yourusername/coding-assistant-bot.git
cd coding-assistant-bot
```

### 2. Set your API key

This project uses the Anthropic API. The API key is handled by the Anthropic proxy when running inside Claude.ai.

For local development or deployment, open `src/app.js` and add your API key to the fetch headers:

```js
headers: {
  "Content-Type": "application/json",
  "x-api-key": "YOUR_ANTHROPIC_API_KEY",        // add this
  "anthropic-version": "2023-06-01",             // add this
  "anthropic-dangerous-direct-browser-access": "true"  // add this for browser usage
}
```

Get your API key at: https://console.anthropic.com

### 3. Run locally

No build step needed. Just open `index.html` in your browser, or use a simple local server:

```bash
# Python
python -m http.server 3000

# Node.js
npx serve .
```

Then open `http://localhost:3000`.

## Pushing to GitHub

```bash
# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Coding Assistant AI chatbot"

# Create a new repo on GitHub, then:
git remote add origin https://github.com/yourusername/coding-assistant-bot.git
git branch -M main
git push -u origin main
```

## Deploying (optional)

You can deploy this for free on:
- **GitHub Pages** — push to `gh-pages` branch or enable in repo settings
- **Vercel** — `vercel deploy`
- **Netlify** — drag and drop the folder

## License

MIT
