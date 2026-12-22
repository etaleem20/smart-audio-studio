# V17 — Female Urdu voice: browser integration design

Status: **candidate identified, runtime research completed; playback not yet demonstrated**.

## Existing production
- `export-worker.js`: Nano Urdu TTS via Zafar205 nano-urdu-tts; eSpeak NG; not Piper-compatible.
- `local-play.js`: credit-based streaming with worker messages. Keep unchanged on main.
- Do not mislabel pitch changes as female voices.

## Candidate
- Aegis Female Urdu, `ur_PK-aegis_female-medium.onnx` and companion `.onnx.json`.
- Source: https://huggingface.co/rhasspy/piper-voices/tree/main/ur/ur_PK/aegis_female/medium
- Inspect model card, license, attribution, phonemizer and CORS before redistribution.
- Large model (~63.5 MB) is a meaningful first-load and Android memory cost.

## Browser runtime research
- https://github.com/Mintplex-Labs/piper-tts-web — Piper ONNX inference in browser; `TtsSession` and `predict` return WAV Blob.
- https://github.com/therealtimex/piper-tts-web — fork with custom `CachedFileReader` / `pathMap`, potentially useful for a custom Urdu model not in built-in voice catalog.
- **Caution:** Neither runtime is confirmed to support this specific Urdu model, its phonemizer, or CDN/CORS in our deployed environment.

## Prototype steps (isolated branch)
1. Pin and vendor a browser-compatible runtime and its WASM assets; inspect dependency licenses.
2. Map the exact Aegis model + config URLs; validate fetch/CORS and JSON structure.
3. Implement separate worker using the chosen runtime; do not modify production `export-worker.js`.
4. Test a single short Urdu sentence and record actual audio output and duration.
5. Measure first load, memory and 5-minute audio on Android and desktop.
6. If successful, integrate female selection with an explicit fallback to current Nano Urdu TTS.
7. Verify news pronunciation (بِٹ کوائن، بِل، ایتھیریم), long reports and interrupted downloads.

## Release gate
No production dropdown entry until actual female speech is generated and user verifies quality. No claim of completed integration based on model metadata alone.
