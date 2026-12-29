# MindDrop

A mobile-first, static, local-first Progressive Web App. No server, accounts, analytics, npm dependencies or owner-paid infrastructure. Everything under this directory is the deployable application.

## Publish for free with GitHub Pages

1. Create a new **public** GitHub repository (e.g. `minddrop`). Free GitHub Pages normally requires a public repository. The code will be public, not the thoughts.
2. Upload the **contents** of this ZIP at the repository root, so `index.html`, `app.js`, `style.css`, `sw.js`, `manifest.webmanifest`, `` and `.nojekyll` are at the top level. Do not upload personal backups or API keys.
3. Commit to the `main` branch.
4. Open repository Settings > Pages. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, and Save.
5. After GitHub deploys the site, open the link shown on the Pages settings screen. It is usually `https://YOUR-USERNAME.github.io/minddrop/`. Ensure HTTPS is enabled.
6. Share that link on WhatsApp. Users can install the same app independently. Android Chrome: menu > Install app / Add to Home screen. iPhone Safari: Share > Add to Home Screen. If opened in WhatsApp's in-app browser, open in Chrome/Safari first.

Official guide: https://docs.github.com/en/pages/quickstart

### Local preview (computer)

From the extracted directory:
```sh
python3 -m http.server 8000
```
Open http://localhost:8000. Do not simply double-click index.html: speech, IndexedDB and service worker capabilities depend on browser context. For phone installation use HTTPS hosting.

## How it works

- **Capture:** type naturally or tap the large microphone to save audio. If supported, on first use you can opt into browser speech recognition; this may use the browser vendor's online service and is not guaranteed offline. If live transcription fails or is unavailable, audio is retained, and you can add a transcript in the thought details. Native keyboard dictation in the text box is another option. Keep the page open while recording and tap stop to save.
- **Organisation:** lightweight rules split text into distinct thoughts, clean titles, infer categories and types, and extract topic keywords. Edit the results at any time. This is not a generative AI model, so classification can be wrong, context can be missed, and multiple sentences may split more than intended.
- **Thoughts:** filter work/personal (personal includes family, finance, health), individual categories and open loops. Search titles, summaries, tags, and original captures. Tap a thought to edit it, play its audio, resolve an open loop, or delete it. Deleting the final thought of a capture also deletes the source recording.
- **Insights:** today's / last 7 / last 30 days' briefing; common topics, open loops, related thoughts and possible duplicates using keyword overlap. Doesn't infer that a task is complete until you mark it resolved.
- **Ask:** local keyword retrieval with matching thought cards. For generative answers, choose on-device AI if available or explicitly export a prompt to an external assistant.
- **AI:** select ChatGPT, Gemini or Claude in Settings. The app can copy a prompt and open that provider separately; paste the prompt into your own account. To refine a capture, paste the returned JSON into MindDrop to import. No chatbot subscription is used automatically and no API keys are requested. Compatible browsers exposing the experimental LanguageModel API can optionally run AI locally; it may require a model download and is not universally available. Automatic enhancement is opt-in.
- **Backup/export:** JSON includes recordings as base64, original text and organised thoughts. Restore merges captures, preserving existing matching IDs. Markdown export contains readable text but no audio. Both exports are plaintext: keep them private. Settings can request persistent browser storage and delete all thought data.
- **Offline:** after a successful first online visit and service-worker installation, capture, search, insights and data export work offline. In-browser speech recognition and external chatbots may still require internet.

## Privacy and limitations

Data stays in IndexedDB for this origin/browser profile. There is no mandatory login, server-side account, cloud sync, admin panel, payment feature or shared database. A different device/browser or private window is independent. Clearing site data, losing the device, OS storage pressure or browser restrictions can remove data. Back up regularly. Browser storage is not app-level encrypted; secure the phone and don't share backups casually. No automatic AI/API requests to cloud providers are made, but opt-in speech recognition may be processed by the browser vendor. External AI sharing requires user action. On-device AI functionality varies by browser/device. Follow workplace policies for confidential information. This is not enterprise-grade security.

For updates, keep the same GitHub Pages URL, update the files, increment CACHE in sw.js and update assets as needed. Changing the origin or browser profile will not migrate IndexedDB data. Back up before upgrades.

## Testing notes

JavaScript syntax and static asset validation, plus automated local logic tests are supplied in the test report. The workspace's Chromium executable was incomplete; real-browser end-to-end and actual Android/iPhone microphone/install behavior require testing on a device after publication. The browser automation test is included under tests/ for reproduction with Python Playwright and Chromium.
