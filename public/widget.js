(function () {
  var script =
    document.currentScript ||
    document.querySelector('script[data-key][src*="widget.js"]');
  if (!script) return;

  var key = script.getAttribute("data-key");
  if (!key) {
    console.error("Zinttech chat: add data-key to the script tag.");
    return;
  }

  var base = new URL(script.src).origin;
  var color = script.getAttribute("data-color") || "#7a1212";
  if (!/^#[0-9a-fA-F]{3,8}$/.test(color)) color = "#7a1212";
  var storeKey = "zinttech_chat_" + key.slice(0, 14);

  var history = [];
  try {
    history = JSON.parse(sessionStorage.getItem(storeKey) || "[]");
    if (!Array.isArray(history)) history = [];
  } catch (e) {
    history = [];
  }

  var sending = false;
  var loaded = false;
    var greeting = "Hi! How can I help you today?";

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmt(text) {
    var s = esc(text);
    s = s.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<]+)/g, function (m, pre, url) {
      var trail = "";
      var mm = url.match(/[.,;:!?)]+$/);
      if (mm) {
        trail = mm[0];
        url = url.slice(0, -trail.length);
      }
      return (
        pre +
        '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' +
        url + "</a>" + trail
      );
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/^\s*[-*]\s+/gm, "\u2022 ");
    s = s.replace(/\n/g, "<br>");
    return s;
  }

  var css = `
    *{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
    .btn{position:fixed;right:20px;bottom:20px;width:56px;height:56px;border-radius:50%;border:0;background:${color};cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;z-index:2147483646}
    .panel{position:fixed;right:20px;bottom:90px;width:360px;max-width:calc(100vw - 24px);height:520px;max-height:calc(100vh - 110px);background:#fff;color:#111;border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.3);display:none;flex-direction:column;overflow:hidden;z-index:2147483647}
    .panel.open{display:flex}
    .head{background:${color};color:#fff;padding:12px 14px;display:flex;justify-content:space-between;align-items:center}
    .title{font-weight:600;font-size:15px}
    .sub{font-size:11px;opacity:.85}
    .x{background:none;border:0;color:#fff;font-size:26px;line-height:1;cursor:pointer;padding:0 4px}
    .msgs{flex:1;overflow-y:auto;padding:12px;background:#f5f5f5}
    .m{max-width:85%;padding:8px 12px;border-radius:14px;margin:6px 0;font-size:14px;line-height:1.45;word-wrap:break-word;overflow-wrap:anywhere}
    .u{background:${color};color:#fff;margin-left:auto;border-bottom-right-radius:4px}
    .a{background:#fff;color:#111;border:1px solid #e5e5e5;border-bottom-left-radius:4px}
    .a a{color:${color}}
    .foot{display:flex;gap:8px;padding:10px;border-top:1px solid #e5e5e5;background:#fff}
    input{flex:1;min-width:0;padding:10px 12px;border:1px solid #d4d4d4;border-radius:10px;font-size:16px;outline:none;color:#111;background:#fff}
    .send{background:${color};color:#fff;border:0;border-radius:10px;padding:0 16px;font-size:14px;font-weight:600;cursor:pointer}
    .note      <div class="note">AI can make mistakes. Please check important details. <a href="${base}" target="_blank" rel="noopener noreferrer">Powered by Zinttech AI</a></div>
        .note a{color:inherit}
    @media (max-width:480px){
      .panel{right:12px;left:12px;width:auto;bottom:84px;height:calc(100vh - 110px);height:calc(100dvh - 110px)}
    }
  `;

  var html = `
    <button class="btn" aria-label="Open chat">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
    </button>
    <div class="panel" role="dialog" aria-label="Chat">
      <div class="head">
        <div><div class="title">Assistant</div><div class="sub">AI assistant</div></div>
        <button class="x" aria-label="Close chat">&times;</button>
      </div>
      <div class="msgs"></div>
      <div class="foot">
        <input type="text" placeholder="Type your message..." maxlength="1000" />
        <button class="send">Send</button>
      </div>
      <div class="note">AI can make mistakes. Please check important details. <a href="${base}" target="_blank" rel="noopener noreferrer">Powered by Zinttech AI</a></div>
    </div>
  `;

  var host = document.createElement("div");
  var root = host.attachShadow({ mode: "open" });
  root.innerHTML = "<style>" + css + "</style>" + html;

  var btn = root.querySelector(".btn");
  var panel = root.querySelector(".panel");
  var closeBtn = root.querySelector(".x");
  var title = root.querySelector(".title");
  var msgs = root.querySelector(".msgs");
  var input = root.querySelector("input");
  var sendBtn = root.querySelector(".send");

  function addMsg(role, text) {
    var d = document.createElement("div");
    d.className = "m " + (role === "user" ? "u" : "a");
    if (role === "user") d.textContent = text;
    else d.innerHTML = fmt(text);
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    return d;
  }

  function render() {
    msgs.innerHTML = "";
        addMsg("assistant", greeting);
    history.forEach(function (m) {
      addMsg(m.role, m.content);
    });
  }

  function save() {
    try {
      sessionStorage.setItem(storeKey, JSON.stringify(history.slice(-30)));
    } catch (e) {}
  }

  function loadConfig() {
    if (loaded) return;
    loaded = true;
    fetch(base + "/api/agent-chat", { headers: { "X-Api-Key": key } })
      .then(function (r) {
        return r.json();
      })
            .then(function (d) {
        if (d.name) title.textContent = d.name;
        if (d.greeting) {
          greeting = d.greeting;
          if (history.length === 0) render();
        }
        if (d.error) addMsg("assistant", d.error);
      })
      .catch(function () {});
  }

  async function send() {
    var text = input.value.trim();
    if (!text || sending) return;
    sending = true;
    input.value = "";
    history.push({ role: "user", content: text });
    addMsg("user", text);
    var typing = addMsg("assistant", "...");
    try {
      var res = await fetch(base + "/api/agent-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Api-Key": key },
        body: JSON.stringify({ messages: history.slice(-20) }),
      });
      var data = await res.json();
      var reply = data.reply || data.error || "Sorry, something went wrong.";
      typing.innerHTML = fmt(reply);
      if (data.reply) history.push({ role: "assistant", content: reply });
      else history.pop();
    } catch (e) {
      typing.textContent = "Network error. Please try again.";
      history.pop();
    }
    save();
    sending = false;
    msgs.scrollTop = msgs.scrollHeight;
  }

  btn.addEventListener("click", function () {
    panel.classList.toggle("open");
    if (panel.classList.contains("open")) {
      loadConfig();
      input.focus();
    }
  });
  closeBtn.addEventListener("click", function () {
    panel.classList.remove("open");
  });
  sendBtn.addEventListener("click", send);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") send();
  });

  render();

  function mount() {
    document.body.appendChild(host);
  }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();