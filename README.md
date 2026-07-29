# AI Prompt Generator

A modern, responsive web app that turns any rough request into a structured,
professional AI prompt — complete with Role, Objective, Context, Requirements,
Constraints, Output Format, Tone, and Best Practices.

Built with Flask, vanilla JavaScript, and SQLite. No build step, no frontend
framework — just clean, modular code.

---

## Features

- **Prompt Generator** — describe any request, pick a category, and get an
  instantly structured, copy-paste-ready AI prompt.
- **19 built-in categories** across Programming, Writing, Academic, Business &
  Marketing, and Creative & Visual — Python, HTML, CSS, JavaScript, SQL, Data
  Structures, Algorithms, Machine Learning, AI, Writing, Email, Resume,
  Assignment, Research, Business, Marketing, Image Generation, Presentation,
  and General.
- **History** — save generated prompts to a local SQLite database; search,
  copy, download, or delete them anytime.
- **Light / Dark mode** with a distinctive "blueprint console" visual theme.
- **Client + server-side validation** with friendly inline error messages.
- **Fully responsive** — desktop, tablet, and mobile.
- **Local draft autosave** — your in-progress input is never lost on refresh.

---

## Folder Structure

```
AI-Prompt-Generator/
│
├── app.py                 # Flask app & all routes
├── config.py               # Central configuration (paths, category map)
├── requirements.txt
├── README.md
│
├── templates/
│   ├── base.html            # Shared header/nav/footer
│   ├── index.html           # Generator page
│   ├── history.html         # History page
│   └── settings.html         # Settings page
│
├── static/
│   ├── css/
│   │   ├── theme.css          # Colour tokens, light/dark variables
│   │   ├── style.css          # Base reset, typography, shared components
│   │   ├── home.css           # Generator-page-specific styles
│   │   ├── animation.css       # Transitions, hover states, loading states
│   │   └── responsive.css      # Tablet & mobile breakpoints
│   │
│   ├── js/
│   │   ├── app.js             # Bootstrap: toasts, nav, history & settings pages
│   │   ├── promptGenerator.js   # Generator page logic (calls /api/generate)
│   │   ├── validation.js        # Client-side input validation
│   │   ├── storage.js           # localStorage wrapper (drafts, last category)
│   │   ├── copy.js              # Clipboard copy utility
│   │   ├── download.js          # File download utility
│   │   └── theme.js             # Light/dark mode toggle
│   │
│   └── images/
│
├── prompts/                # JSON template data per category
│   ├── general.json
│   ├── coding.json
│   ├── writing.json
│   ├── business.json
│   ├── education.json
│   ├── marketing.json
│   └── image.json
│
├── database/
│   └── history.db           # Created automatically on first run
│
└── utils/
    ├── helper.py             # Loads/caches category JSON templates
    ├── formatter.py           # Builds the final structured prompt text
    └── validator.py           # Server-side request validation
```

---

## Installation

1. **Clone or extract** the project folder.
2. **Create a virtual environment** (recommended):
   ```bash
   python3 -m venv venv
   source venv/bin/activate   # On Windows: venv\Scripts\activate
   ```
3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

## How to Run

```bash
python app.py
```

Then open **http://localhost:5000** in your browser.

The SQLite database (`database/history.db`) is created automatically the
first time the app starts — no manual setup needed.

---

## Technologies Used

- **Backend:** Python, Flask, SQLite
- **Frontend:** HTML5, CSS3, vanilla JavaScript (ES6)
- **Data:** JSON prompt templates
- **Storage:** SQLite (history) + browser localStorage (drafts, theme, last
  category)

---

## Future Improvements

- User accounts so history syncs across devices
- Export history as a single PDF/Markdown file
- Direct "send to ChatGPT / Claude" API integration
- More granular sub-templates per category (e.g. React, Django, Flutter)
- Prompt versioning/diffing in history

---

Built as a clean, modular reference implementation — every major concern
(routing, validation, formatting, storage, theming) lives in its own file.
