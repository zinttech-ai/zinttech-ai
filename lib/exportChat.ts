export type ExportMsg = { role: "user" | "assistant"; content: string };
type Opts = { title: string; botName: string; messages: ExportMsg[] };

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inline(s: string) {
  let t = esc(s);
  t = t.replace(/`([^`]+)`/g, "<code>$1</code>");
  t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  t = t.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2">$1</a>'
  );
  return t;
}

function mdToHtml(md: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let inCode = false;
  let list: "ul" | "ol" | null = null;
  let para: string[] = [];

  const flushPara = () => {
    if (para.length > 0) {
      out.push(`<p>${inline(para.join(" "))}</p>`);
      para = [];
    }
  };
  const closeList = () => {
    if (list) {
      out.push(`</${list}>`);
      list = null;
    }
  };

  for (const raw of lines) {
    if (raw.trim().startsWith("```")) {
      if (inCode) {
        out.push("</code></pre>");
        inCode = false;
      } else {
        flushPara();
        closeList();
        out.push("<pre><code>");
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      out.push(esc(raw) + "\n");
      continue;
    }

    const line = raw.trimEnd();
    if (!line.trim()) {
      flushPara();
      closeList();
      continue;
    }

    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      flushPara();
      closeList();
      const level = Math.min(h[1].length + 2, 6);
      out.push(`<h${level}>${inline(h[2])}</h${level}>`);
      continue;
    }

    const ul = line.match(/^\s*[-*•]\s+(.*)$/);
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      flushPara();
      const type = ul ? "ul" : "ol";
      if (list !== type) {
        closeList();
        out.push(`<${type}>`);
        list = type;
      }
      const text = (ul ? ul[1] : ol ? ol[1] : "") as string;
      out.push(`<li>${inline(text)}</li>`);
      continue;
    }

    if (/^-{3,}$/.test(line.trim())) {
      flushPara();
      closeList();
      out.push("<hr>");
      continue;
    }

    closeList();
    para.push(line.trim());
  }
  flushPara();
  closeList();
  if (inCode) out.push("</code></pre>");
  return out.join("\n");
}

function plain(md: string) {
  return md
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/```[a-zA-Z]*\n?/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1 ($2)");
}

function slug(s: string) {
  return s.replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "chat";
}

function download(name: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportText({ title, botName, messages }: Opts) {
  const lines = [
    title,
    `Exported from Zinttech AI on ${new Date().toLocaleString()}`,
    "",
  ];
  for (const m of messages) {
    lines.push(`${m.role === "user" ? "You" : botName}:`);
    lines.push(m.role === "user" ? m.content : plain(m.content));
    lines.push("");
  }
  lines.push(
    "AI can make mistakes. Please review important information before relying on it."
  );
  download(`${slug(title)}.txt`, lines.join("\n"));
}

const CSS = `
@page { margin: 16mm; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #111; line-height: 1.5; font-size: 13px; max-width: 760px; margin: 0 auto; padding: 16px; }
h1 { font-size: 20px; margin: 0 0 4px; }
.meta { color: #666; font-size: 11px; margin-bottom: 18px; }
.msg { margin: 0 0 14px; padding: 10px 12px; border-radius: 8px; border: 1px solid #ddd; }
.msg.user { background: #f3e9e9; border-color: #e4cfcf; }
.who { font-weight: 700; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #7a1212; margin-bottom: 4px; }
.txt p { margin: 0 0 8px; }
.txt ul, .txt ol { margin: 0 0 8px; padding-left: 22px; }
.txt h3, .txt h4, .txt h5, .txt h6 { margin: 10px 0 4px; }
pre { background: #f5f5f5; padding: 8px; border-radius: 6px; white-space: pre-wrap; word-break: break-word; font-size: 12px; }
code { background: #f0f0f0; padding: 0 3px; border-radius: 3px; }
pre code { background: none; padding: 0; }
a { color: #7a1212; }
.foot { margin-top: 18px; font-size: 11px; color: #777; border-top: 1px solid #ddd; padding-top: 8px; }
@media print { body { padding: 0; } }
`;

export function exportPdf({ title, botName, messages }: Opts) {
  const body = messages
    .map(
      (m) =>
        `<div class="msg ${m.role}"><div class="who">${
          m.role === "user" ? "You" : esc(botName)
        }</div><div class="txt">${
          m.role === "user"
            ? esc(m.content).replace(/\n/g, "<br>")
            : mdToHtml(m.content)
        }</div></div>`
    )
    .join("");

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(
    title
  )}</title><style>${CSS}</style></head><body><h1>${esc(
    title
  )}</h1><div class="meta">Exported from Zinttech AI &middot; ${esc(
    new Date().toLocaleString()
  )}</div>${body}<div class="foot">AI can make mistakes. Please review important information before relying on it.</div></body></html>`;

  const w = window.open("", "_blank");
  if (!w) {
    alert(
      "Your browser blocked the export window. Please allow pop-ups for this site and try again."
    );
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 500);
}