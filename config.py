"""
Central configuration for the AI Prompt Generator app.
Keeping this separate makes it easy to change paths, add categories,
or tweak app-wide settings without touching app.py.
"""

import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

PROMPTS_DIR = os.path.join(BASE_DIR, "prompts")
DATABASE_DIR = os.path.join(BASE_DIR, "database")
DATABASE_PATH = os.path.join(DATABASE_DIR, "history.db")

# Maps each category key (used in the UI/API) to the JSON file that holds
# its template data. Multiple categories can share one file.
CATEGORY_FILE_MAP = {
    "general": "general.json",
    "python": "coding.json",
    "html": "coding.json",
    "css": "coding.json",
    "javascript": "coding.json",
    "sql": "coding.json",
    "data-structures": "coding.json",
    "algorithms": "coding.json",
    "machine-learning": "coding.json",
    "ai": "coding.json",
    "writing": "writing.json",
    "email": "writing.json",
    "resume": "writing.json",
    "assignment": "education.json",
    "research": "education.json",
    "marketing": "marketing.json",
    "business": "business.json",
    "image-generation": "image.json",
    "presentation": "image.json",
}

# Human-friendly category groups for the dropdown in the UI
CATEGORY_GROUPS = {
    "General": ["general"],
    "Programming": ["python", "html", "css", "javascript", "sql",
                     "data-structures", "algorithms", "machine-learning", "ai"],
    "Writing": ["writing", "email", "resume"],
    "Academic": ["assignment", "research"],
    "Business & Marketing": ["business", "marketing"],
    "Creative & Visual": ["image-generation", "presentation"],
}

MAX_INPUT_LENGTH = 800
MIN_INPUT_LENGTH = 3

DEBUG = True
HOST = "0.0.0.0"
PORT = 5000
