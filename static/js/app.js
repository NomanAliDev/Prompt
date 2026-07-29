/**
 * app.js
 * App-wide bootstrap: toast notifications, active-nav highlighting,
 * and the history/settings page logic (the generator page has its
 * own dedicated file: promptGenerator.js).
 */

const Toast = (() => {
  let toastEl = null;
  let hideTimer = null;

  function ensureEl() {
    if (toastEl) return toastEl;
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    document.body.appendChild(toastEl);
    return toastEl;
  }

  function show(message, type = "default") {
    const el = ensureEl();
    el.textContent = message;
    el.className = `toast visible ${type}`;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      el.classList.remove("visible");
    }, 2800);
  }

  return { show };
})();

function highlightActiveNav() {
  const path = window.location.pathname;
  document.querySelectorAll("nav.main-nav a").forEach((link) => {
    const href = link.getAttribute("href");
    const isActive = href === path || (href !== "/" && path.startsWith(href));
    link.classList.toggle("active", href === "/" ? path === "/" : isActive);
  });
}

/* ---------------------------------------------------------------------- */
/* History page                                                            */
/* ---------------------------------------------------------------------- */

function initHistoryPage() {
  const listEl = document.getElementById("historyList");
  if (!listEl) return;

  const searchInput = document.getElementById("historySearch");
  const emptyState = document.getElementById("historyEmpty");

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function renderItems(items) {
    listEl.innerHTML = "";
    if (!items.length) {
      emptyState.style.display = "block";
      return;
    }
    emptyState.style.display = "none";

    items.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "card history-item";
      card.style.marginBottom = "16px";
      card.style.animationDelay = `${Math.min(index * 0.04, 0.4)}s`;

      const date = new Date(item.created_at).toLocaleString();
      card.innerHTML = `
        <div class="output-meta">
          <span class="tag">${escapeHtml(item.category)}</span>
          <span class="tag" style="background:transparent;border-color:var(--border-color);color:var(--text-muted);">${date}</span>
        </div>
        <p style="color:var(--text-primary); font-weight:600; margin-bottom:6px;">${escapeHtml(item.user_input)}</p>
        <div class="output-body" style="max-height:180px;">${escapeHtml(item.prompt_text)}</div>
        <div class="btn-row" style="margin-top:16px;">
          <button class="btn btn-secondary" data-action="copy" data-id="${item.id}">📋 Copy</button>
          <button class="btn btn-secondary" data-action="download" data-id="${item.id}">⬇️ Download</button>
          <button class="btn btn-danger" data-action="delete" data-id="${item.id}">🗑️ Delete</button>
        </div>
      `;
      listEl.appendChild(card);
    });
  }

  async function loadHistory(query = "") {
    try {
      const res = await fetch(`/api/history${query ? `?q=${encodeURIComponent(query)}` : ""}`);
      const data = await res.json();
      if (data.success) {
        renderItems(data.items);
      }
    } catch (e) {
      Toast.show("Could not load history.", "error");
    }
  }

  listEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;

    if (action === "download") {
      DownloadUtil.downloadHistoryItem(id);
    }

    if (action === "copy") {
      const card = btn.closest(".card");
      const text = card.querySelector(".output-body").textContent;
      const ok = await CopyUtil.copyText(text);
      Toast.show(ok ? "Copied to clipboard." : "Copy failed.", ok ? "success" : "error");
    }

    if (action === "delete") {
      if (!confirm("Delete this saved prompt? This cannot be undone.")) return;
      const res = await fetch(`/api/history/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        Toast.show("Deleted.", "success");
        loadHistory(searchInput ? searchInput.value.trim() : "");
      } else {
        Toast.show(data.error || "Delete failed.", "error");
      }
    }
  });

  let searchTimer = null;
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => loadHistory(searchInput.value.trim()), 250);
    });
  }

  loadHistory();
}

/* ---------------------------------------------------------------------- */
/* Settings page                                                           */
/* ---------------------------------------------------------------------- */

function initSettingsPage() {
  const clearDraftBtn = document.getElementById("clearDraftBtn");
  const clearHistoryBtn = document.getElementById("clearAllHistoryBtn");

  if (clearDraftBtn) {
    clearDraftBtn.addEventListener("click", () => {
      AppStorage.clearDraft();
      Toast.show("Draft cleared.", "success");
    });
  }

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", async () => {
      if (!confirm("This will permanently delete ALL saved prompt history. Continue?")) return;
      try {
        const res = await fetch("/api/history");
        const data = await res.json();
        if (data.success) {
          await Promise.all(data.items.map((item) => fetch(`/api/history/${item.id}`, { method: "DELETE" })));
          Toast.show("All history cleared.", "success");
        }
      } catch (e) {
        Toast.show("Something went wrong.", "error");
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  highlightActiveNav();
  initHistoryPage();
  initSettingsPage();
});
