# Focus Timer

A simple Pomodoro-style focus timer that runs entirely in the browser, with task tracking and a daily session streak.

## Features

- Focus (25 min), Short Break (5 min), and Long Break (15 min) modes
- Circular progress ring and countdown display
- Daily streak counter for completed focus sessions (stored in `localStorage`)
- Lightweight task list with done/remove actions (stored in `localStorage`)
- Chime sound and confetti animation when a focus session completes

## Running locally

No build step or dependencies are required. Open `index.html` directly in a browser, or serve the folder with any static file server, e.g.:

```bash
python3 -m http.server
```

Then visit `http://localhost:8000`.

## Files

- `index.html` — markup and structure
- `style.css` — styling
- `script.js` — timer logic, streak tracking, and task list behavior
