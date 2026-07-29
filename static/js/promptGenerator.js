/**
 * promptGenerator.js
 * Drives the home page: category selection, calling /api/generate,
 * rendering the output panel, and wiring the action buttons
 * (Generate, Copy, Save, Download, Clear, Regenerate).
 */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("generatorForm");
  if (!form) return; // Not on the home page

  const input = document.getElementById("userInput");
  const categorySelect = document.getElementById("categorySelect");
  const generateBtn = document.getElementById("generateBtn");
  const clearBtn = document.getElementById("clearBtn");
  const regenerateBtn = document.getElementById("regenerateBtn");
  const copyBtn = document.getElementById("copyBtn");
  const saveBtn = document.getElementById("saveBtn");
  const downloadBtn = document.getElementById("downloadBtn");

  const outputBody = document.getElementById("outputBody");
  const outputMeta = document.getElementById("outputMeta");
  const outputEmpty = document.getElementById("outputEmpty");
  const outputActions = document.getElementById("outputActions");

  const fieldWrap = document.getElementById("inputField");
  const errorEl = document.getElementById("inputError");
  const charCounter = document.getElementById("charCounter");

  let lastResult = null; // { prompt_text, category, role }
  let lastUserInput = "";

  // --- Restore last draft & category ------------------------------------
  input.value = AppStorage.getDraft();
  categorySelect.value = AppStorage.getLastCategory();
  updateCharCounter();

  const cachedResult = AppStorage.getLastResult();
  if (cachedResult && input.value.trim()) {
    renderResult(cachedResult, input.value.trim());
  }

  // --- Autosave draft + char counter --------------------------------------
  input.addEventListener("input", () => {
    AppStorage.saveDraft(input.value);
    updateCharCounter();
    Validation.clearFieldError(fieldWrap, errorEl);
  });

  categorySelect.addEventListener("change", () => {
    AppStorage.saveLastCategory(categorySelect.value);
  });

  function updateCharCounter() {
    const len = input.value.length;
    charCounter.textContent = `${len} / ${Validation.MAX_LENGTH}`;
    charCounter.classList.toggle("warn", len > Validation.MAX_LENGTH);
  }

  // --- Quick example chips -------------------------------------------------
  document.querySelectorAll(".quick-example").forEach((chip) => {
    chip.addEventListener("click", () => {
      input.value = chip.dataset.example || chip.textContent.trim();
      categorySelect.value = chip.dataset.category || categorySelect.value;
      AppStorage.saveDraft(input.value);
      AppStorage.saveLastCategory(categorySelect.value);
      updateCharCounter();
      Validation.clearFieldError(fieldWrap, errorEl);
      input.focus();
    });
  });

  // --- Generate --------------------------------------------------------
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    generatePrompt();
  });

  regenerateBtn.addEventListener("click", () => generatePrompt());

  async function generatePrompt() {
    const validation = Validation.validateInput(input.value);
    if (!validation.valid) {
      Validation.showFieldError(fieldWrap, errorEl, validation.message);
      input.focus();
      return;
    }
    Validation.clearFieldError(fieldWrap, errorEl);

    setLoading(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_input: input.value.trim(),
          category: categorySelect.value,
        }),
      });
      const data = await res.json();

      if (!data.success) {
        Toast.show(data.error || "Something went wrong.", "error");
        return;
      }

      lastResult = data.data;
      lastUserInput = input.value.trim();
      AppStorage.saveLastResult(lastResult);
      renderResult(lastResult, lastUserInput);
      Toast.show("Prompt generated.", "success");
    } catch (err) {
      Toast.show("Network error. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }

  function setLoading(isLoading) {
    generateBtn.disabled = isLoading;
    regenerateBtn.disabled = isLoading;
    generateBtn.innerHTML = isLoading
      ? `<span class="loading-dots"><span></span><span></span><span></span></span> Generating`
      : "⚡ Generate Prompt";
  }

  function renderResult(result, userInput) {
    outputEmpty.style.display = "none";
    outputBody.style.display = "block";
    outputActions.style.display = "flex";

    outputMeta.innerHTML = `
      <span class="tag">${escapeHtml(result.category)}</span>
      <span class="tag" style="background:transparent;border-color:var(--border-color);color:var(--text-muted);">${escapeHtml(result.role)}</span>
    `;
    outputBody.textContent = result.prompt_text;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  // --- Clear -------------------------------------------------------------
  clearBtn.addEventListener("click", () => {
    input.value = "";
    AppStorage.clearDraft();
    Validation.clearFieldError(fieldWrap, errorEl);
    updateCharCounter();
    outputBody.style.display = "none";
    outputActions.style.display = "none";
    outputEmpty.style.display = "block";
    outputMeta.innerHTML = "";
    lastResult = null;
    input.focus();
  });

  // --- Copy ----------------------------------------------------------------
  copyBtn.addEventListener("click", async () => {
    if (!lastResult) return;
    const ok = await CopyUtil.copyText(lastResult.prompt_text);
    Toast.show(ok ? "Copied to clipboard." : "Copy failed.", ok ? "success" : "error");
  });

  // --- Download --------------------------------------------------------
  downloadBtn.addEventListener("click", () => {
    if (!lastResult) return;
    DownloadUtil.downloadAsTextFile(lastResult.prompt_text, `ai-prompt-${lastResult.category}.txt`);
  });

  // --- Save to history ---------------------------------------------------
  saveBtn.addEventListener("click", async () => {
    if (!lastResult) return;
    try {
      const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_input: lastUserInput,
          category: lastResult.category,
          prompt_text: lastResult.prompt_text,
        }),
      });
      const data = await res.json();
      Toast.show(data.success ? "Saved to history." : (data.error || "Save failed."), data.success ? "success" : "error");
    } catch (err) {
      Toast.show("Network error while saving.", "error");
    }
  });
});
