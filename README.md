# ⚽ Football Rules Academy

An interactive "Football Rules" learning extension, built with **Flask** (backend)
and **vanilla HTML / CSS / JavaScript** (frontend, no build step required).

It explains the laws of football in beginner-friendly language, with animated
pitch diagrams, a fully interactive drag-and-drop offside simulator, and a
short quiz after every rule.

---

## ✨ Features

- **Home page** with a prominent "Learn the Rules" entry point (the "Rules"
  button/extension described in the brief).
- **Rule listing page** showing every rule as a card, with a "✓ Completed"
  badge once you've finished that rule's quiz (remembered via `localStorage`).
- **11 rules covered**: Offside, Fouls, Free Kicks, Penalty Kicks, Throw-ins,
  Goal Kicks, Corner Kicks, Handball, Yellow & Red Cards, Match Duration, and
  Extra Time & Penalty Shootouts.
- **Animated SVG pitch diagrams** for every rule — players and the ball move
  through a short sequence with captions explaining what's happening, plus
  Play/Replay controls.
- **Interactive drag-and-drop offside simulator** — drag the attacker around
  the pitch and get a live ONSIDE / OFFSIDE verdict, with a "New Scenario"
  button to randomize defender positions.
- **Quiz after every rule** with instant feedback, progress dots, and a score
  summary.
- **Fully responsive** — works on desktop and mobile (including touch
  drag-and-drop for the offside widget).
- **A small JSON API** (`/api/rules`, `/api/rules/<id>`) for future reuse of
  the content elsewhere on the site.

---

## 🗂 Project Structure

```
football-rules/
│
├── app.py                  # Flask app + routes
├── rules_data.py           # ALL rule content, animation keyframes & quizzes
├── requirements.txt
├── README.md
│
├── static/
│   ├── css/
│   │   ├── main.css        # global layout, header/footer, hero, cards
│   │   ├── rules.css       # rule detail page, pitch diagram, quiz UI
│   │   └── offside.css     # offside-widget-specific styling
│   ├── js/
│   │   ├── main.js              # nav toggle + progress tracking (localStorage)
│   │   ├── pitch-renderer.js    # shared SVG pitch-drawing helpers
│   │   ├── animation-engine.js  # generic keyframe animation player
│   │   ├── offside.js           # interactive drag-and-drop offside widget
│   │   └── quiz.js              # generic reusable quiz component
│   ├── images/              # (placeholder for future image assets)
│   └── animations/          # (placeholder for future animation assets)
│
└── templates/
    ├── base.html            # shared layout (header/footer/nav)
    ├── index.html           # main website landing page
    ├── rules.html           # rule listing page
    ├── rule_detail.html     # single rule page (explanation + diagram + quiz)
    └── 404.html
```

---

## 🚀 Running locally

```bash
# 1. (Recommended) create a virtual environment
python -m venv venv
source venv/bin/activate      # on Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Run the app
python app.py
```

Then open **http://127.0.0.1:5000** in your browser.

---

## 🧩 How it's organized for easy expansion

Everything content-related lives in **`rules_data.py`** as a list of plain
dictionaries — no rule-specific code is hard-coded into `app.py` or the
templates. Each rule has:

1. `id`, `icon`, `title`, `short` — used on the cards and page headers.
2. `explanation` — a list of beginner-friendly bullet points.
3. `animation` — either:
   - `{"type": "sequence", "players": [...], "steps": [...]}` for the
     generic animated pitch diagram (used by `animation-engine.js`), or
   - `{"type": "interactive"}` for a fully custom widget like the offside
     simulator (handled by its own JS file, e.g. `offside.js`).
4. `quiz` — a list of question dictionaries (`question`, `options`,
   `correct`, `explanation`), automatically rendered by the generic
   `Quiz` component in `quiz.js`.

### Adding a brand-new rule (generic animation)

1. Open `rules_data.py` and copy an existing rule dictionary (e.g. the
   "Fouls" entry) as a template.
2. Give it a new `id`, `icon`, `title`, `short`, and `explanation`.
3. Define `players` (their starting positions on the 100×64 pitch grid) and
   `steps` (each step moves some players/the ball and shows a caption).
4. Write 1–3 `quiz` questions.
5. That's it — no HTML, CSS, or JS changes required. The route
   `/rules/<your-new-id>` will work immediately, and the new rule will show
   up automatically on the rule listing page and in the Prev/Next pager.

### Adding a new custom interactive widget (like offside)

1. Add a rule dictionary with `"animation": {"type": "interactive"}`.
2. In `templates/rule_detail.html`, add an `{% elif rule.id == 'your-id' %}`
   branch with your custom markup (see the offside branch for reference).
3. Create `static/js/your-id.js` and load it conditionally in the
   `extra_js` block, following the `offside.js` pattern.

---

## 🛠 Notes on the tech choices

- **No frontend build tooling** (no React/Webpack/etc.) — everything is
  plain HTML/CSS/JS so it's easy to read, modify, and deploy anywhere Flask
  runs.
- **SVG pitch diagrams** are drawn and animated entirely with JavaScript
  (`pitch-renderer.js`), so the same pitch-drawing code is shared between
  the generic animation engine and the offside widget — only one
  implementation to maintain.
- **`localStorage`** is used only for remembering quiz completion (a
  "nice-to-have" UX touch); the app works perfectly without it if storage
  is unavailable (e.g. private browsing).

---

## 📈 Possible future enhancements

- Persist quiz scores/progress in a real database (e.g. SQLite via
  Flask-SQLAlchemy) and add user accounts.
- Add more interactive widgets in the style of the offside simulator for
  rules like handball (drag the ball to see when contact counts) or fouls
  (slider for tackle timing/force).
- Add real video clips or hand-drawn illustrations alongside the SVG
  diagrams.
- Internationalization (multiple languages) for the rule explanations.
