const SYSTEM_PROMPT = `You are CodeBot, an expert coding assistant with deep knowledge across all major programming languages and frameworks.

You specialize in:
- Writing clean, efficient, production-ready code
- Debugging and fixing errors with clear explanations
- Code reviews with actionable feedback
- Explaining complex concepts simply
- Optimizing performance bottlenecks
- Converting code between languages
- Suggesting best practices and design patterns

Guidelines:
- Always provide working code examples when relevant
- Format code in proper markdown code blocks with the language specified (e.g. \`\`\`python)
- Explain *what* the code does and *why* you wrote it that way
- If given buggy code, identify the root cause clearly
- Be concise but thorough — no unnecessary padding
- When multiple approaches exist, briefly mention trade-offs`;

const API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-20250514";

let conversationHistory = [];

const messagesEl = document.getElementById("messages");
const inputEl = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");

inputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

inputEl.addEventListener("input", () => {
  inputEl.style.height = "auto";
  inputEl.style.height = Math.min(inputEl.scrollHeight, 160) + "px";
});

document.getElementById("new-chat-btn").addEventListener("click", () => {
  conversationHistory = [];
  messagesEl.innerHTML = `
    <div class="welcome">
      <div class="welcome-icon">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#7c6ff7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
      </div>
      <h1>Coding Assistant AI</h1>
      <p>Ask me to write, debug, review, or explain code in any language.</p>
      <div class="suggestion-grid">
        <button class="suggestion" onclick="useSuggestion(this)">Write a Python function to sort a list of dicts by a key</button>
        <button class="suggestion" onclick="useSuggestion(this)">Explain how async/await works in JavaScript</button>
        <button class="suggestion" onclick="useSuggestion(this)">Debug this: why is my useEffect running twice?</button>
        <button class="suggestion" onclick="useSuggestion(this)">Convert this Python code to TypeScript</button>
      </div>
    </div>`;
});

document.getElementById("menu-btn").addEventListener("click", () => {
  document.querySelector(".sidebar").classList.toggle("open");
});

function useSuggestion(btn) {
  inputEl.value = btn.textContent.trim();
  inputEl.dispatchEvent(new Event("input"));
  sendMessage();
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatMessage(text) {
  let html = escapeHtml(text);

  // Code blocks with language
  html = html.replace(/```(\w+)?\n?([\s\S]*?)```/g, (_, lang, code) => {
    const language = lang || "plaintext";
    const highlighted = hljs.getLanguage(language)
      ? hljs.highlight(code.trim(), { language }).value
      : escapeHtml(code.trim());
    return `<pre><div class="code-header"><span class="code-lang">${language}</span><button class="copy-btn" onclick="copyCode(this)">Copy</button></div><code class="hljs language-${language}">${highlighted}</code></pre>`;
  });

  // Inline code
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

  // Italic
  html = html.replace(/\*(.*?)\*/g, "<em>$1</em>");

  // Unordered lists
  html = html.replace(/^[-*] (.+)/gm, "<li>$1</li>");
  html = html.replace(/(<li>.*<\/li>)/s, "<ul>$1</ul>");

  // Numbered lists
  html = html.replace(/^\d+\. (.+)/gm, "<li>$1</li>");

  // Paragraphs (double newlines)
  html = html
    .split(/\n{2,}/)
    .map((p) => {
      if (p.startsWith("<pre>") || p.startsWith("<ul>") || p.startsWith("<ol>")) return p;
      return `<p>${p.replace(/\n/g, "<br>")}</p>`;
    })
    .join("");

  return html;
}

function copyCode(btn) {
  const code = btn.closest("pre").querySelector("code").innerText;
  navigator.clipboard.writeText(code).then(() => {
    btn.textContent = "Copied!";
    setTimeout(() => (btn.textContent = "Copy"), 2000);
  });
}

function appendMessage(role, content) {
  // Remove welcome screen on first message
  const welcome = messagesEl.querySelector(".welcome");
  if (welcome) welcome.remove();

  const row = document.createElement("div");
  row.className = `message-row ${role}`;

  const avatarEl = document.createElement("div");
  avatarEl.className = `msg-avatar ${role === "bot" ? "bot-avatar" : "user-avatar"}`;
  avatarEl.textContent = role === "bot" ? "</>" : "U";

  const contentEl = document.createElement("div");
  contentEl.className = "message-content";

  const bubble = document.createElement("div");
  bubble.className = `bubble ${role === "bot" ? "bot-bubble" : "user-bubble"}`;
  bubble.innerHTML = role === "bot" ? formatMessage(content) : escapeHtml(content);

  contentEl.appendChild(bubble);
  row.appendChild(avatarEl);
  row.appendChild(contentEl);
  messagesEl.appendChild(row);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return bubble;
}

function showTyping() {
  const row = document.createElement("div");
  row.className = "message-row bot";
  row.id = "typing-row";
  row.innerHTML = `
    <div class="msg-avatar bot-avatar"></></div>
    <div class="message-content">
      <div class="bubble bot-bubble">
        <div class="typing-indicator"><span></span><span></span><span></span></div>
      </div>
    </div>`;
  messagesEl.appendChild(row);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function removeTyping() {
  const row = document.getElementById("typing-row");
  if (row) row.remove();
}

async function sendMessage() {
  const text = inputEl.value.trim();
  if (!text) return;

  inputEl.value = "";
  inputEl.style.height = "auto";
  sendBtn.disabled = true;

  appendMessage("user", text);
  conversationHistory.push({ role: "user", content: text });
  showTyping();

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1500,
        system: SYSTEM_PROMPT,
        messages: conversationHistory,
      }),
    });

    const data = await response.json();
    removeTyping();

    if (data.content && data.content.length > 0) {
      const reply = data.content.map((b) => b.text || "").join("");
      conversationHistory.push({ role: "assistant", content: reply });
      appendMessage("bot", reply);
    } else {
      appendMessage("bot", "Something went wrong. Please try again.");
    }
  } catch (err) {
    removeTyping();
    appendMessage("bot", "Network error. Please check your connection and try again.");
    console.error(err);
  }

  sendBtn.disabled = false;
  inputEl.focus();
}
