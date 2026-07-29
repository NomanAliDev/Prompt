"""
General helper functions: loading and caching prompt template JSON files.
"""

import json
import os
from functools import lru_cache

from config import PROMPTS_DIR, CATEGORY_FILE_MAP, CATEGORY_GROUPS


@lru_cache(maxsize=None)
def _load_json_file(filename: str) -> dict:
    """Loads and caches a single JSON template file from /prompts."""
    path = os.path.join(PROMPTS_DIR, filename)
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def get_category_template(category: str) -> dict:
    """
    Returns the template dict for a given category key, e.g. 'python'.
    Falls back to the 'general' template if the category is unknown.
    """
    filename = CATEGORY_FILE_MAP.get(category, CATEGORY_FILE_MAP["general"])
    file_data = _load_json_file(filename)
    return file_data.get(category, file_data.get("general", {}))


def get_all_categories() -> dict:
    """Returns the category groups used to populate the UI dropdown."""
    return CATEGORY_GROUPS


def category_label(category: str) -> str:
    """Returns a human-friendly label for a category key."""
    template = get_category_template(category)
    return template.get("label", category.title())
