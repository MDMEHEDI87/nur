# A Garden of Feelings

A romantic midnight-navy interactive proposal experience dedicated to **Nur Afruja**, from **Mehedi Hasan**, built around red roses, white Gardenia (Gondhoraj) blossoms, and midnight navy blue.

All fonts (`Playfair Display`, `Cormorant Garamond`, `Noto Serif Bengali`), photorealistic botanical scenes, and original synthesized romantic piano audio (`garden_theme.wav`) are bundled **locally with relative paths** (`./...`), so the experience works completely offline inside the Android app **and** deploys directly to **GitHub Pages** (including under a repository subpath like `https://<username>.github.io/<repo-name>/`).

## What Is Included

- **Offline HTML5 Web Bundle (`app/src/main/assets/garden/`)**:
  - Opening midnight garden scene with blooming transition
  - Seven separate full-screen chapters navigated strictly by visible Back and Next arrows
  - Chapter 07 sincere life partner proposal with **YES ❤️** and **I NEED MORE TIME** outcomes
  - Complete **English / বাংলা** language toggle (preserves active chapter and music playback)
  - Floating music controls (Play/Pause, Mute/Unmute, Volume slider) backed by local `garden_theme.wav` and subtle Web Audio sound effects
  - Interactive touch effects: rose petal bursts, gardenia blooms, golden sparkles, floating hearts, and light ripples
- **Android Host App**: Edge-to-edge Jetpack Compose + WebView container serving local assets offline over a virtual HTTPS origin with safe-area insets, lifecycle audio pause/resume, and hardware Back button integration.

## Deploying to GitHub Pages

### Option 1 — Deploy This Repository via GitHub Actions (Recommended)
1. Push this repository to GitHub (for example, a new repo named `garden-of-feelings`).
2. In your repository on GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The included workflow (`.github/workflows/deploy-pages.yml`) automatically publishes `app/src/main/assets/garden/` whenever you push to `main` (no Node build step required).
5. Your live site will appear at `https://<your-username>.github.io/<repo-name>/`.

### Option 2 — Standalone Static Repo
Copy the contents of `app/src/main/assets/garden/` (`index.html`, `styles/`, `js/`, `images/`, `audio/`, `fonts/`) into the root of any GitHub repository, enable **Settings → Pages → Deploy from a branch (`main` / `/ (root)`)**, and save. Because every asset uses a relative path (`./...`), it works immediately under any repository subpath.

## Testing Locally in a Browser
```bash
python3 -m http.server 8000 --directory app/src/main/assets/garden
```
Then open `http://localhost:8000` in your browser. (ES modules require serving over HTTP rather than opening `index.html` via `file://`.)
