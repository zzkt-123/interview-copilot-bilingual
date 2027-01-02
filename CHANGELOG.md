# Changelog

## [0.4.1] — 2027-01-03

### Changed

- Added "unofficial project / not affiliated with, sponsored by, or endorsed by ericwang915/interview-copilot, Microsoft, or any other company" statements to the README, `THIRD_PARTY_NOTICES.md`, and Settings.
- Bundled `LICENSE` and `THIRD_PARTY_NOTICES.md` inside the Windows installer.
- Added **Settings → About & third-party licenses** with the project MIT license, third-party notices, and the LXGW 975 Yuan font OFL text.
- No functional changes.

## [0.4.0] — 2027-01-02

### Added

- GLM ASR (`glm-asr-2512`) and MiniMax ASR (`asr-1.0`) as segmented speech providers.
- GLM (Zhipu) answers, defaulting to the `glm-5.4` thinking model.
- MiniMax answers, defaulting to the `MiniMax-M4` thinking model (temperature omitted, as required by M4).
- Shared GLM / MiniMax key section in Settings; one key can cover ASR + answers for each vendor.
- MiniMax language header mapping (`en-US` → `en`, `zh` → `zh`, auto → omit).
- OpenAI answers (`gpt-6.3-astra` default) and OpenAI ASR (`gpt-transcribe`, segmented).
- Claude (Anthropic) answers via the OpenAI-compatible endpoint (`claude-sonnet-5-6` default); answer-only (no ASR).
- Overlay transparency slider (0–100%, default 65%) with see-through background and no backdrop blur.
- Overlay screen-share / recording privacy toggle using OS content protection; applied after the overlay is shown so Windows DWM picks it up.
- Overlay readability pass: restored the original system UI font, brighter primary/muted colours, heavier answer text (600), larger sizes (14px transcript / 15px question+answer), stronger text shadow; removed background blur so underlying page text stays crisp.
- README overlay screenshot updated to the new transparent overlay.

### Notes

- GLM, MiniMax and OpenAI ASR/answers were live-tested with real keys.
- OpenAI answer and Claude answer were implemented and tested with mocked request/response streams; no OpenAI/Claude API keys were available for a live test at release time.

## [0.3.0] — 2026-12-26

### Added

- Chinese / English UI switch (`auto` / `zh` / `en`) for the main window and overlay.
- All settings, prep, context drawer, empty states, statuses, and overlay labels are localized.
- README screenshots refreshed for the new Focus Deck layout, rounded font, and Chinese UI.

## [0.2.0] — 2026-12-26

### Changed

- New Focus Deck layout: left command rail, top control bar, transcript strip, question/answer stage, and slide-over context drawer.
- UI font changed to LXGW 975 Yuan SC (rounded; SIL OFL 1.1).
- Knowledge Base moved into the context drawer; identity and Q&A summaries are shown there.

## [0.1.1] — 2026-12-26

### Added

- DeepSeek ASR provider (`/v1/tools/asr`) as an optional speech-to-text engine.
- DeepSeek single-key mode: DeepSeek ASR + DeepSeek answers can share one API key.
- DeepSeek ASR uses local silence-based segmenting and sends complete WAV segments, because the official endpoint does not support streaming.

## [0.1.0] — 2026-12-25

First public preview.

### Added

- Bilingual interview copilot: answer in English (or the question's language) with a Simplified Chinese translation below it.
- Question translation: English interviewer questions are translated to Chinese.
- Pre-interview identity setup and a Q&A bank; relevant Q&A entries are used as preferential answer context.
- Floating overlay window (`Ctrl+Shift+H`) showing interviewer transcript, question/translation, answer/translation, and listening/answer controls.
- Theme switcher: Midnight Aurora (default blue), Obsidian Glass, Graphite Minimal, and Original Light. Overlay follows the theme.
- Cloud speech recognition providers:
  - Qwen3-ASR Realtime (Alibaba Cloud Model Studio / Bailian)
  - Deepgram Nova-3 (optional)
- Answer providers:
  - Qwen (Alibaba Bailian) — single-key mode with Qwen3-ASR
  - DeepSeek
  - Ollama (local)
- Encrypted API-key storage using Electron `safeStorage`; keys are used only in the main process.
- Main-process WebSocket STT clients; the renderer never receives provider keys.
- Settings UI with provider selection, version/region, model, bilingual toggle, always-on-top, and saved-key status.
- Optional auto-answer and global hotkey.
- Project is based on the MIT-licensed `ericwang915/interview-copilot`; see `THIRD_PARTY_NOTICES.md`.

### Known limitations

- Local ASR is not included yet.
- No screen-share-invisible overlay.
