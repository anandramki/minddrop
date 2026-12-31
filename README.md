# MindDrop

A mobile-first, static, local-first Progressive Web App. No server, accounts, analytics or owner-paid infrastructure. Optional on-device AI downloads its open model runtime and weights. Everything under this directory is the deployable application.

## Publish for free with GitHub Pages

1. Create a new **public** GitHub repository (e.g. `minddrop`). Free GitHub Pages normally requires a public repository. The code will be public, not the thoughts.
2. Upload the **contents** of this ZIP at the repository root, so `index.html`, `app.js`, `style.css`, `sw.js`, `manifest.webmanifest`, the PNG app icons, `models.js`, `model-worker.js` and `.nojekyll` are at the top level. Do not upload personal backups or API keys.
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

JavaScript syntax and static asset validation, plus automated local logic tests are supplied in the test report. The workspace's Chromium executable was incomplete; real-browser end-to-end and actual Android/iPhone microphone/install behavior require testing on a device after publication. The browser automation test is included in browser_smoke.py for reproduction with Python Playwright and Chromium.

## Version 2: searchable audio
- In Capture, tap **Set up transcription** or Settings → **Download speech model**. Use Wi-Fi. Keep the app open during download and processing. Whisper Tiny (multilingual ONNX) and Transformers.js 3.8.1 are downloaded from Hugging Face and jsDelivr. Allow roughly 100–200 MB for model and runtime; actual usage varies. Once loaded, automatic transcription operates on captured audio in a worker; no cloud inference is performed. Audio is retained before processing. Recordings without transcripts are clearly marked and can be processed together or individually. For live browser recognition instead, opt in via Settings (browser may use vendor network speech services).
- Older recordings without transcripts are identified automatically; they use the existing IndexedDB database unchanged. A failed or interrupted job leaves the original recording intact. Open a recording or use **Transcribe saved audio** to retry. Background browser execution is not guaranteed; reopen MindDrop and it resumes unprocessed recordings while auto-transcription is enabled. Existing text and manually edited thoughts are guarded against stale processing results.
- Optional **Download AI model** uses ONNX Community SmolLM2 360M Instruct q4 (386 MB weights plus runtime). The checkbox triggers model setup when browser AI is unavailable. AI responses may be inaccurate or invalid; rule-based organisation remains when refinement fails. Results are editable and original captures are preserved.
- A model's prior setup does not guarantee browser cache retention. If files are evicted, the model may have to be downloaded again. Offline model inference is best-effort based on cached assets; ordinary capture/search works independently. Model download requests disclose normal network metadata to the distributors; audio/text are not sent to their inference APIs. The pinned CDN runtime is third-party executable code. No API secrets are provided or stored. Use workplace policy for confidential information.
- Actual model loading, inference speed, accuracy and offline reload need device testing; mobile browsers can terminate workers under memory pressure. Use recordings under ten minutes. English and supported speech languages may vary in accuracy; try a short sample first.


## Version 2.1: Daily digest
Open **Today’s summary** from Capture or **Insights**. The digest combines all searchable thoughts in the selected local calendar day (or previous 7/30 days), groups overlapping topics under Work, Personal and Other, and highlights unresolved commitments and ideas. Choose a previous date, filter Work/Personal, copy the consolidated digest, or drill into original thought cards. Untranscribed recordings are counted separately and excluded until transcribed. The local digest uses extractive rules and does not require an AI model; optional AI narrative processes selected thoughts in batches, or shares a prompt explicitly with the chosen external assistant. Existing captures are unchanged.

### Version 3: My Actions
Open **Actions** in the navigation or on Capture. Written drops and searchable voice transcripts can produce open loops automatically, including coordinated commitments such as “call Alex, prepare the report by Friday, and check with Sam.” Ideas remain thoughts. Existing open loops (including resolved ones) appear automatically; the IndexedDB database is unchanged. Use the circle to complete or reopen an action, or Edit action to set Open, In progress, Waiting, Someday, Completed or Dismissed, a due date, priority and person. Any thought can be converted via Thought details → Turn into action. Search includes person names, and filters include Work/Personal/Other, overdue, due today, waiting and status. Dates such as today/tomorrow/by Friday are interpreted relative to the original capture date, not the day the action is viewed. Ambiguous dates are left blank; always review inferred values.

The daily briefing shows due today, overdue, waiting and completed today. Exact duplicate active action text is flagged, never merged or deleted automatically. The original text/audio and action completion history remain on-device. JSON backups preserve action metadata; Markdown export includes status, due date, priority and person. Reorganising a capture preserves existing tracked actions; AI refinement preserves extracted open loops. Rephrased duplicates may still occur. Calendar export creates a downloadable all-day .ics event for import into a compatible calendar app (no calendar sync or guaranteed notification). No background notification scheduler, external account, AI requirement or owner cost is introduced. Voice-to-action requires a transcript; voice commands to close matching actions are not provided in V3.

### Version 4: Proactive MindDrop
Optional configurable morning, evening, overdue, Sunday and Monday reminders; export recurring calendar alerts without a relay. Email a digest manually from Insights. For true Web Push and optional automatic evening email when the app is closed, each user can configure their own authenticated personal Cloudflare Worker/KV and Google Apps Script mail relay. No service or account is mandatory; no central data store or owner-operated service is added. Email sends only the selected latest synced digest (not original audio), with an explicit opt-in. Setup, revocation and privacy details: [AUTOMATION.md](AUTOMATION.md). Automatic delivery is not active until the user configures and tests the relay.

## V4.1: Email preferences
Enter a recipient in Settings → Reminders & email; choose daily, Sunday weekly or both, individual times, and all/work/personal/outstanding actions. Preferences save locally, and email drafts use the address. Automated sending still requires a personal relay and updated Google Apps Script as described in AUTOMATION.md. The sender accepts delivery only to its configured authorised recipient; test delivery before relying on it. No recipient is hardcoded into the app.
