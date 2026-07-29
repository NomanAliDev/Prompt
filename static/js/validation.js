/**
 * validation.js
 * Client-side validation for the prompt generator form.
 * Mirrors the server-side rules in utils/validator.py so the user
 * gets instant feedback before the request is even sent.
 */

const Validation = (() => {
  const MIN_LENGTH = 3;
  const MAX_LENGTH = 800;

  function validateInput(value) {
    const trimmed = (value || "").trim();
    if (!trimmed) {
      return { valid: false, message: "Please enter a request before generating a prompt." };
    }
    if (trimmed.length < MIN_LENGTH) {
      return { valid: false, message: `Please enter at least ${MIN_LENGTH} characters.` };
    }
    if (trimmed.length > MAX_LENGTH) {
      return { valid: false, message: `Please keep your request under ${MAX_LENGTH} characters.` };
    }
    return { valid: true, message: "" };
  }

  function showFieldError(fieldEl, errorEl, message) {
    fieldEl.classList.add("has-error");
    errorEl.textContent = message;
    errorEl.classList.add("visible");
  }

  function clearFieldError(fieldEl, errorEl) {
    fieldEl.classList.remove("has-error");
    errorEl.textContent = "";
    errorEl.classList.remove("visible");
  }

  return { validateInput, showFieldError, clearFieldError, MIN_LENGTH, MAX_LENGTH };
})();
