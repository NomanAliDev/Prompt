"""
Core prompt-generation logic.
Takes a raw user request + category template and composes a structured,
professional AI prompt: Role, Objective, Context, Requirements,
Constraints, Output Format, Tone, Best Practices.
"""

from datetime import datetime

from utils.helper import get_category_template


def _bullet_list(items: list[str]) -> str:
    """Formats a list of strings as a Markdown bullet list."""
    if not items:
        return "- None specified."
    return "\n".join(f"- {item}" for item in items)


def build_optimized_prompt(user_input: str, category: str) -> dict:
    """
    Builds a structured, professional AI prompt from a raw user request.

    Returns a dict containing:
      - 'prompt_text': the final formatted prompt (ready to copy/paste)
      - 'category': the category used
      - 'role': the AI role selected
      - 'created_at': ISO timestamp
    """
    template = get_category_template(category)

    role = template.get("role", "Expert AI Assistant")
    requirements = template.get("requirements", [])
    constraints = template.get("constraints", [])
    output_format = template.get("output_format", "Well-structured Markdown response.")
    tone = template.get("tone", "Clear and professional")
    best_practices = template.get("best_practices", [])

    objective = user_input.strip().rstrip(".") + "."

    prompt_text = f"""# Optimized AI Prompt

You are a **{role}**.

## Objective
{objective}

## Context
The user wants a complete, ready-to-use result for the request above. Treat this as a real deliverable — not a rough draft — and fill in reasonable, clearly-labeled assumptions rather than leaving gaps if any detail is missing.

## Requirements
{_bullet_list(requirements)}

## Constraints
{_bullet_list(constraints)}

## Output Format
{output_format}

## Tone / Style
{tone}

## Best Practices to Follow
{_bullet_list(best_practices)}

---
Please produce the complete result now, following all sections above exactly.
"""

    return {
        "prompt_text": prompt_text.strip(),
        "category": category,
        "role": role,
        "created_at": datetime.utcnow().isoformat(),
    }
