# Disqus Integration – Discussion & Comments Only

This app uses Disqus **only for discussions and comments**. It is not used for form submissions or application data storage. All comment data is stored and moderated by Disqus.

---

## Components

| Component        | Role |
|-----------------|------|
| **DisqusEmbed** | Low-level embed: loads the official Disqus script, sets `page.identifier` / `page.url` / `page.title`, and renders `#disqus_thread`. Handles lazy-load and SPA reload. |
| **Disqus**       | Reusable wrapper used on content pages (e.g. Google Forms, Calendar). Reads `VITE_DISQUS_SHORTNAME`, passes identifier/title/url to DisqusEmbed. |
| **DisqusComments** | Standalone page at `/disqus-comments` to try different identifiers and titles. |

---

## How identifiers work

- **`page.identifier`** and **`page.url`** together define **one Disqus thread**. Same identifier + same URL ⇒ same thread; different identifier or URL ⇒ different thread.
- Use **unique, stable identifiers per page** (e.g. route-based: `google-forms`, `google-calendar`, or dynamic: `post-${postId}`, `assignment-${assignmentId}`, `announcement-${id}`) so:
  - Comments don’t mix between pages.
  - Refreshing the page keeps the same thread.
- Identifiers are sanitized: alphanumeric, hyphen, underscore only (max 200 chars). Invalid characters are replaced so Disqus gets a safe value.

---

## How Disqus reloads on route change (SPA)

1. User navigates to a new page → the same `<Disqus>` (or `<DisqusEmbed>`) can receive a new `identifier` / `url` / `title`.
2. The effect in DisqusEmbed runs with the new props and updates `window.disqus_config` with the new `page.identifier`, `page.url`, `page.title`.
3. If **`window.DISQUS`** already exists (embed script was loaded before), we call **`DISQUS.reset({ reload: true, config: ... })`** so the existing `#disqus_thread` div is reused and shows the thread for the new page.
4. If the script hasn’t loaded yet, the next time it runs it will use the latest `disqus_config`, so the first load still shows the correct thread.

Result: one thread per page, no mixing, and compatibility with refresh, logout, and re-login (Disqus keeps sessions on their side).

---

## Data flow

```
Your page
  → Disqus component receives identifier (and optional url, title)
  → DisqusEmbed sets window.disqus_config (page.identifier, page.url, page.title)
  → Official script https://SHORTNAME.disqus.com/embed.js loads (lazy when in viewport)
  → Disqus servers use identifier + url to find or create a thread
  → Comments are stored and served by Disqus (not in your database)
  → On SPA navigation, DISQUS.reset({ reload: true }) loads the new thread in #disqus_thread
```

---

## Configuration

- **Shortname:** Set `VITE_DISQUS_SHORTNAME` in `.env` (from your Disqus site).
- **HTTPS:** Use HTTPS in production; the embed script is loaded over HTTPS.
- **Trusted domains:** In Disqus Admin → Settings → Advanced → Trusted Domains, add your domain (e.g. `localhost` for dev, your production domain).

---

## Authentication

- **Default:** Disqus sign-in (email or social). No extra config.
- **Optional SSO:** Pass an `sso` object to DisqusEmbed (e.g. `remote_auth_s3`, `api_key` from your backend) when you implement Disqus SSO so users can use your app’s login for commenting.
- **Require login:** You can set `requireLogin` on the component; full control (e.g. disallow anonymous) is in Disqus Admin moderation settings.

---

## Moderation

- **Report / Delete / Approve** are handled in [Disqus Admin](https://disqus.com/admin/). Configure moderation rules and trusted moderators there. The embed does not store or moderate comments locally.

---

## Performance & UX

- **Lazy-load:** Disqus is loaded only when the comment section enters the viewport (optional, default on).
- **Not global:** The embed script is injected only where a Disqus component is rendered.
- **Theme:** Disqus styling is controlled by Disqus (and their admin). Your app’s dark/light theme does not change Disqus’s iframe; you can still wrap the embed in a container and style the page around it.

---

## Usage example

```jsx
// On a content page – one thread per route or per resource
<Disqus
  identifier="google-forms"
  title="Forms for Education – Quizzes & Feedback"
/>

// With dynamic ID (e.g. assignment page)
<Disqus
  identifier={`assignment-${assignmentId}`}
  title={assignmentTitle}
  url={canonicalUrl}
/>
```
