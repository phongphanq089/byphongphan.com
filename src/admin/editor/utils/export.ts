const STANDALONE_HTML_STYLES = `
  :root,
  html[data-theme="dark"] {
    --bg: #09090b;
    --surface: #111114;
    --surface-muted: #18181b;
    --fg: #f4f4f5;
    --fg-muted: #a1a1aa;
    --border: rgba(255, 255, 255, 0.12);
    --accent: #8b5cf6;
  }

  html[data-theme="light"] {
    --bg: #ffffff;
    --surface: #f8fafc;
    --surface-muted: #f1f5f9;
    --fg: #09090b;
    --fg-muted: #52525b;
    --border: rgba(9, 9, 11, 0.12);
    --accent: #7c3aed;
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  html {
    scrollbar-width: thin;
    scrollbar-color: rgba(161, 161, 170, 0.35) transparent;
  }

  *::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  *::-webkit-scrollbar-track {
    background: transparent;
  }

  *::-webkit-scrollbar-thumb {
    background: rgba(161, 161, 170, 0.3);
    border-radius: 9999px;
  }

  *::-webkit-scrollbar-thumb:hover {
    background: rgba(161, 161, 170, 0.55);
  }

  *::-webkit-scrollbar-corner {
    background: transparent;
  }

  body {
    margin: 0;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--bg);
    color: var(--fg);
    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 16px;
    line-height: 1.75;
    -webkit-font-smoothing: antialiased;
    transition: background-color 0.2s ease, color 0.2s ease;
  }

  .topbar {
    position: sticky;
    top: 0;
    z-index: 20;
    border-bottom: 1px solid var(--border);
    background: color-mix(in srgb, var(--bg) 85%, transparent);
    backdrop-filter: blur(10px);
  }

  .topbar-inner {
    max-width: 960px;
    margin: 0 auto;
    padding: 0.75rem 1.75rem;
    border-left: 1px solid var(--border);
    border-right: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .doc-meta {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
    font-size: 0.8125rem;
    color: var(--fg-muted);
  }

  .doc-dot {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 9999px;
    background: var(--accent);
    flex-shrink: 0;
  }

  .doc-title {
    color: var(--fg);
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .doc-date {
    white-space: nowrap;
  }

  .theme-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.375rem 0.75rem;
    border-radius: 0.5rem;
    border: 1px solid var(--border);
    background: var(--surface-muted);
    color: var(--fg);
    font-size: 0.75rem;
    font-weight: 500;
    cursor: pointer;
    flex-shrink: 0;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .theme-toggle:hover {
    border-color: var(--accent);
  }

  .theme-toggle svg {
    width: 0.95rem;
    height: 0.95rem;
    flex-shrink: 0;
  }

  .article {
    width: 100%;
    max-width: 960px;
    flex: 1;
    margin: 0 auto;
    padding: 2.5rem 1.75rem 5rem;
    border-left: 1px solid var(--border);
    border-right: 1px solid var(--border);
  }

  h1, h2, h3 {
    color: var(--fg);
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.02em;
    margin: 1.75rem 0 0.75rem;
  }
  h1 { font-size: 2rem; }
  h2 { font-size: 1.5rem; }
  h3 { font-size: 1.25rem; font-weight: 600; }
  .article > :first-child { margin-top: 0; }

  p {
    margin: 0 0 1rem;
  }

  a {
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  ul, ol {
    margin: 0.75rem 0 1rem;
    padding-left: 1.5rem;
  }
  li {
    margin: 0.3rem 0;
  }

  /* Check List */
  li[role="checkbox"] {
    position: relative;
    list-style: none;
    padding-left: 1.65rem;
    margin-left: -1.5rem;
  }
  li[role="checkbox"]::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0.38rem;
    width: 1rem;
    height: 1rem;
    border-radius: 0.25rem;
    border: 1px solid var(--border);
    background: var(--surface);
  }
  li[role="checkbox"][aria-checked="true"]::before {
    border-color: var(--accent);
    background: var(--accent);
  }
  li[role="checkbox"][aria-checked="true"]::after {
    content: "";
    position: absolute;
    left: 0.34rem;
    top: 0.52rem;
    width: 0.32rem;
    height: 0.55rem;
    border: solid #ffffff;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
  }
  li[role="checkbox"][aria-checked="true"] {
    color: var(--fg-muted);
    text-decoration: line-through;
  }

  blockquote {
    margin: 1.25rem 0;
    padding: 0.25rem 0 0.25rem 1rem;
    border-left: 3px solid var(--accent);
    color: var(--fg-muted);
    font-style: italic;
  }

  hr {
    margin: 2rem 0;
    border: none;
    border-top: 1px solid var(--border);
  }

  /* Inline code & Code blocks */
  :not(pre) > code:not([data-gutter]):not([data-highlight-language]) {
    padding: 0.15rem 0.4rem;
    border-radius: 0.35rem;
    background: var(--surface-muted);
    border: 1px solid var(--border);
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.85em;
  }

  pre,
  code[data-gutter],
  code[data-highlight-language] {
    display: block;
    margin: 1.25rem 0;
    padding: 0.9rem 1rem;
    overflow-x: auto;
    border-radius: 0.75rem;
    border: 1px solid var(--border);
    background: var(--surface) !important;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.825rem;
    line-height: 1.65;
    tab-size: 2;
  }

  code[data-gutter] {
    position: relative;
    padding-left: 3.25rem;
  }
  code[data-gutter]::before {
    content: attr(data-gutter);
    position: absolute;
    top: 0.9rem;
    bottom: 0.9rem;
    left: 0;
    width: 2.5rem;
    padding-right: 0.625rem;
    border-right: 1px solid var(--border);
    color: var(--fg-muted);
    opacity: 0.55;
    text-align: right;
    white-space: pre-wrap;
    user-select: none;
  }

  .code-wrapper {
    position: relative;
    margin: 1.25rem 0;
  }
  .code-wrapper > pre,
  .code-wrapper > code[data-gutter],
  .code-wrapper > code[data-highlight-language] {
    margin: 0;
  }
  .code-collapsed {
    max-height: 260px;
    overflow: hidden !important;
    padding-bottom: 2.5rem !important;
    mask-image: linear-gradient(to bottom, black 68%, transparent 100%);
    -webkit-mask-image: linear-gradient(to bottom, black 68%, transparent 100%);
  }
  .code-toggle-btn {
    position: absolute;
    left: 50%;
    bottom: -0.75rem;
    transform: translateX(-50%);
    z-index: 5;
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.2rem 0.7rem;
    border-radius: 9999px;
    border: 1px solid var(--border);
    background: var(--surface-muted);
    color: var(--fg-muted);
    font-size: 0.7rem;
    font-weight: 500;
    cursor: pointer;
    transition: border-color 0.15s ease, color 0.15s ease;
  }
  .code-toggle-btn:hover {
    border-color: var(--accent);
    color: var(--fg);
  }

  /* Images & Videos */
  figure {
    margin: 1.5rem 0;
    display: flex;
    flex-direction: column;
  }
  figure img,
  figure video {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 0.75rem;
    border: 1px solid var(--border);
    background: #000000;
  }
  figcaption {
    margin-top: 0.5rem;
    text-align: center;
    font-size: 0.8rem;
    color: var(--fg-muted);
  }

  /* Toggle Details */
  details {
    margin: 1.25rem 0;
    padding: 0.75rem 1rem;
    border-radius: 0.75rem;
    border: 1px solid var(--border);
    background: var(--surface);
  }
  summary {
    cursor: pointer;
    font-weight: 600;
    user-select: none;
  }
  details > div {
    margin-top: 0.65rem;
    padding-top: 0.65rem;
    border-top: 1px solid var(--border);
  }

  /* Columns Layout */
  .lexical-export-layout {
    display: grid;
    gap: 1rem;
    margin: 1.25rem 0;
  }
  .lexical-export-layout-item {
    min-width: 0;
    padding: 0.9rem 1rem;
    border-radius: 0.75rem;
    border: 1px solid var(--border);
    background: var(--surface);
  }
  .lexical-export-layout-item > :first-child { margin-top: 0; }
  .lexical-export-layout-item > :last-child { margin-bottom: 0; }

  @media (max-width: 640px) {
    .lexical-export-layout {
      grid-template-columns: 1fr !important;
    }
  }

  /* Embeds */
  [data-embed-provider] {
    margin: 1.5rem 0;
    overflow: hidden;
    border-radius: 0.75rem;
    border: 1px solid var(--border);
    background: var(--surface);
  }
  [data-embed-provider] iframe {
    display: block;
    width: 100%;
    border: 0;
  }
  [data-embed-provider="youtube"] iframe {
    aspect-ratio: 16 / 9;
  }
  [data-embed-provider="figma"] iframe {
    height: 420px;
  }
  [data-embed-provider="tweet"] {
    max-width: 550px;
    margin-left: auto;
    margin-right: auto;
    border: none;
    background: transparent;
  }
  [data-embed-provider="tweet"] iframe {
    height: 460px;
    border-radius: 14px;
  }
`

const CONTRAST_CIRCLE_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="12" cy="12" r="9"></circle>
  <path d="M12 3v18"></path>
  <path d="M12 8.5l-5.5 5.5"></path>
  <path d="M12 4.5l-7.5 7.5"></path>
  <path d="M12 12.5l-5 5"></path>
  <path d="M12 16.5l-3 3"></path>
</svg>`

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
}

function formatExportDate(date: Date): string {
  const hh = String(date.getHours()).padStart(2, "0")
  const mm = String(date.getMinutes()).padStart(2, "0")
  const day = date.getDate()
  const month = date.getMonth() + 1
  const year = date.getFullYear()
  return `${hh}:${mm} ${day} thg ${month}, ${year}`
}

/**
 * Wraps Lexical exported HTML in a self-contained HTML5 document with a custom CSS theme
 * and an interactive Dark/Light mode toggle.
 */
export function buildStandaloneHtml(
  bodyHtml: string,
  title = "Lexical Export"
): string {
  const safeTitle = escapeHtml(title)
  const exportedAt = formatExportDate(new Date())

  return `<!doctype html>
<html lang="en" data-theme="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <style>${STANDALONE_HTML_STYLES}</style>
  </head>
  <body>
    <header class="topbar">
      <div class="topbar-inner">
        <div class="doc-meta">
          <span class="doc-dot"></span>
          <span class="doc-title">${safeTitle}</span>
          <span>&bull;</span>
          <span class="doc-date">${exportedAt}</span>
        </div>
        <button id="theme-toggle" class="theme-toggle" type="button" aria-label="Toggle color theme">
          ${CONTRAST_CIRCLE_ICON}
          <span id="theme-label">Dark</span>
        </button>
      </div>
    </header>
    <main class="article">
      ${bodyHtml}
    </main>
    <script>
      (function () {
        var root = document.documentElement;
        var btn = document.getElementById("theme-toggle");
        var label = document.getElementById("theme-label");
        var saved = localStorage.getItem("lexical-export-theme");
        if (saved === "light" || saved === "dark") {
          root.setAttribute("data-theme", saved);
        }
        function syncLabel() {
          var current = root.getAttribute("data-theme") || "dark";
          if (label) label.textContent = current === "dark" ? "Dark" : "Light";
        }
        syncLabel();
        if (btn) {
          btn.addEventListener("click", function () {
            var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
            root.setAttribute("data-theme", next);
            localStorage.setItem("lexical-export-theme", next);
            syncLabel();
          });
        }

        var codeBlocks = document.querySelectorAll(".article pre, .article code[data-gutter], .article code[data-highlight-language]");
        codeBlocks.forEach(function (block) {
          if (block.parentElement && block.parentElement.tagName === "PRE") return;
          if (block.scrollHeight <= 280) return;

          var wrapper = document.createElement("div");
          wrapper.className = "code-wrapper";
          block.parentNode.insertBefore(wrapper, block);
          wrapper.appendChild(block);

          var lines = (block.textContent || "").split("\\n").length;
          block.classList.add("code-collapsed");

          var toggleBtn = document.createElement("button");
          toggleBtn.type = "button";
          toggleBtn.className = "code-toggle-btn";
          toggleBtn.textContent = "Show more (" + lines + " lines)";

          toggleBtn.addEventListener("click", function () {
            var collapsed = block.classList.toggle("code-collapsed");
            toggleBtn.textContent = collapsed ? "Show more (" + lines + " lines)" : "Show less";
          });

          wrapper.appendChild(toggleBtn);
        });
      })();
    </script>
  </body>
</html>`
}

/**
 * Triggers a browser download for a text-based file.
 */
export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = "text/plain;charset=utf-8"
): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
