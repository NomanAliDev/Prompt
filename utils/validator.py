"""
Validation helpers for incoming requests.
Keeping validation isolated makes it easy to unit test and reuse
across multiple routes (generate, history search, etc.).
"""

from config import MAX_INPUT_LENGTH, MIN_INPUT_LENGTH, CATEGORY_FILE_MAP


def validate_prompt_request(data: dict) -> tuple[bool, str]:
    """
    Validates the payload sent to /api/generate.
    Returns (is_valid, error_message). error_message is empty when valid.
    """
    if not isinstance(data, dict):
        return False, "Invalid request format."

    user_input = (data.get("user_input") or "").strip()
    category = (data.get("category") or "general").strip().lower()

    if not user_input:
        return False, "Please enter a request before generating a prompt."

    if len(user_input) < MIN_INPUT_LENGTH:
        return False, f"Your request is too short. Please enter at least {MIN_INPUT_LENGTH} characters."

    if len(user_input) > MAX_INPUT_LENGTH:
        return False, f"Your request is too long. Please keep it under {MAX_INPUT_LENGTH} characters."

    if category not in CATEGORY_FILE_MAP:
        return False, f"Unknown category: '{category}'."

    return True, ""


def validate_history_id(item_id) -> tuple[bool, str]:
    """Validates a history record id passed in for delete operations."""
    if item_id is None:
        return False, "Missing history item id."
    try:
        int(item_id)
    except (ValueError, TypeError):
        return False, "History item id must be a number."
    return True, ""
