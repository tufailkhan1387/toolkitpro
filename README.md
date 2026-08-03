# ToolKit Pro

All-in-one developer & writer tools: quizzes, feedback, attendance, assignments, Disqus discussions, calendar, and more.

## Quick start

### 1. Install and run the frontend

```bash
npm install
npm run dev
```

Open **http://localhost:5173**. The app runs with Vite.

### 2. (Optional) Run the backend for Attendance & Assignments

The **Class Attendance & Assignment Submission** and teacher dashboard need the Node server:

```bash
cd server
npm install
npm run dev
```

Backend runs on **http://localhost:5001** by default. The frontend proxies `/api` to this port, so attendance and submission forms work without extra config when both are running.

If the server runs on a different port (e.g. 5004), set in the **project root** `.env`:

```env
VITE_API_PROXY_TARGET=http://localhost:5004
```

Then restart `npm run dev` in the project root.

---

## Environment variables

Copy `.env.example` to `.env` in the **project root** and fill in what you use:

| Variable | Purpose |
|----------|---------|
| `VITE_DISQUS_SHORTNAME` | Disqus comments (e.g. `toolkit-4`). Get shortname at [disqus.com](https://disqus.com). Add your domain in Disqus Admin → Settings → Advanced → Trusted Domains (`localhost` for dev, your domain for production). |
| `VITE_GOOGLE_CALENDAR_EMBED_URL` | Google Calendar embed URL (from calendar.google.com → Settings → Integrate calendar). |
| `VITE_REMINDER_API_URL` | Calendar reminder emails API (e.g. `http://localhost:5001/api/reminders`). Must match your server port. |
| `VITE_FORMSPREE_FORM_ID` | Contact form (formspree.io form ID). |
| `VITE_API_PROXY_TARGET` | Backend URL for API proxy (default `http://localhost:5001`). Only if your server runs on another port. |

Server-specific variables (in `server/.env`): see `server/.env.example` (SMTP, PORT, JWT_SECRET, etc.).

---

## Features

- **Forms for Education** – Quizzes & tests (auto-grading), feedback (per quiz, star ratings), event registration, and **Class Attendance & Assignment Submission** (with teacher dashboard and CSV export when the server is running).
- **Disqus Comments** – Standalone discussion/comments; one thread per page via unique identifiers. Configure shortname and Trusted Domains in Disqus Admin.
- **Google Calendar** – Embed and optional reminder emails via backend.
- **Other tools** – PDF, text, converters, and more from the home page.

---

## Production build

```bash
npm run build
```

Set the same `VITE_*` variables in your host’s **build** environment (e.g. Vercel/Netlify env vars) so the built app has the correct Disqus shortname, API proxy target, etc. Then deploy the `dist` folder (or connect the repo to your host).

For **Disqus** on production: add your production domain (e.g. `toolkitpro.cloud`) in Disqus Admin → Settings → Advanced → Trusted Domains (domain only, no `https://` or path).

---

## Project structure

- `src/` – React app (Vite).
- `server/` – Node/Express backend for attendance, submissions, teacher auth, and reminders. Uses SQLite (`server/db/`) and optional file uploads (`server/uploads/`).
- Root `.env` – Frontend env vars (Vite reads these at build/dev).
- `server/.env` – Backend env vars (see `server/.env.example`).

---

## License

Private / as per your project.
