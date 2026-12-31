# Validation

## Completed
- `node --check app.js` and `node --check sw.js`: passed.
- `node logic.test.cjs`: passed. Exercises actual application functions for thought splitting, category/type classification, local summary, keyword retrieval, related thoughts, JSON AI output validation, relative manifest paths and asset existence.
- Icons decoded with Pillow and verified 192×192 and 512×512.
- ZIP checked for integrity.

## Not completed
A Playwright browser run was attempted but the environment's Chromium launcher could not find the binary at /usr/lib/chromium/chromium. Therefore end-to-end browser, IndexedDB persistence, install/service worker, real microphones and speech recognition have not been verified during this build. The on-device LanguageModel API is experimental and was not live-tested.

After deployment, test the WhatsApp link in Chrome on Android and Safari on iPhone; install, type a thought, close/reopen, record audio, verify playback, try live transcription if supported, switch offline, export and restore a backup, and verify deletion.

A reproducible desktop browser smoke test is included at browser_smoke.py. Install Python Playwright and its Chromium browser on a machine with network access, then run:
```sh
pip install playwright
playwright install chromium
python browser_smoke.py
```
It uses a simulated microphone and checks capture, filtering, resolving, insight, prompt generation, theme, backup & restore, offline and reload. Optionally set CHROMIUM_PATH to a working Chromium executable. Real-mobile testing remains important.

## Version 2
Syntax validation of app.js, models.js, model-worker.js, sw.js and the v1 rule/manifest tests passed. Existing IndexedDB schema is unchanged. The downloadable Whisper and SmolLM2 integration uses Transformers.js 3.8.1; model inference is not yet independently verified in the build workspace because the browser binary and unrestricted model-download network are unavailable. Smoke-test on the published site and actual phone, especially downloading the speech model, transcribing a saved recording, search for words in that transcription, and offline cache reuse. Model inference is experimental.


## Version 2.1
`node digest.test.cjs` exercises a 20-drop day, prior dates, work/personal, open loops, ideas, grouping/deduplication, pending audio and AI batch coverage. Existing local logic tests remain passing. JavaScript syntax passed. Mobile UI and model-generated narrative still require verification.

## V3 Action Centre
`node actions.test.cjs` verifies coordinated extraction, ideas vs actions, negatives/completion statements, date parsing across year boundary, people, waiting status, legacy resolved records, completing/reopening without losing the summary, backup normalisation, preservation on reorganisation, filters, calendar export and duplicate flags. Existing logic and digest suites still pass. Android/iPhone browser, microphone, on-device AI model, service-worker update and calendar import require device verification. Date/person extraction is heuristic and editable; no background notification service.

## V4
Syntax checks for app, proactive UI, worker and service worker; existing three logic suites; proactive.test.mjs checks timezone/DST, scheduling days, token matching, push endpoint restrictions and independently decrypts aes128gcm Web Push payload. Live Cloudflare cron, VAPID delivery, browser permission, iOS/Android notification, calendar import and Google MailApp delivery have not been tested with deployed user-owned relay credentials. No automatic mail was sent during development.
