/**
 * storage.js
 * Small wrapper around localStorage for saving drafts and last-used settings.
 * Keeping this isolated means promptGenerator.js and validation.js don't
 * need to know the underlying storage mechanism.
 */

const AppStorage = (() => {
  const DRAFT_KEY = "apg_draft_input";
  const LAST_CATEGORY_KEY = "apg_last_category";
  const LAST_RESULT_KEY = "apg_last_result";

  function saveDraft(text) {
    try {
      localStorage.setItem(DRAFT_KEY, text);
    } catch (e) {
      console.warn("Could not save draft:", e);
    }
  }

  function getDraft() {
    return localStorage.getItem(DRAFT_KEY) || "";
  }

  function clearDraft() {
    localStorage.removeItem(DRAFT_KEY);
  }

  function saveLastCategory(category) {
    localStorage.setItem(LAST_CATEGORY_KEY, category);
  }

  function getLastCategory() {
    return localStorage.getItem(LAST_CATEGORY_KEY) || "general";
  }

  function saveLastResult(resultObj) {
    try {
      localStorage.setItem(LAST_RESULT_KEY, JSON.stringify(resultObj));
    } catch (e) {
      console.warn("Could not save last result:", e);
    }
  }

  function getLastResult() {
    const raw = localStorage.getItem(LAST_RESULT_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  return {
    saveDraft,
    getDraft,
    clearDraft,
    saveLastCategory,
    getLastCategory,
    saveLastResult,
    getLastResult,
  };
})();
