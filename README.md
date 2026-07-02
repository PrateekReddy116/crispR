# CrispR

Hold-to-talk voice-to-text for your desktop. Inspired by Wispr Flow.

**Hold Right Alt + M** → speak → **release** → CrispR transcribes via [Sarvam AI](https://www.sarvam.ai/) and types the result at your cursor (with a clipboard backup).

## Features

- Global hold-to-release hotkey (works when the app is not focused)
- Slim floating pill UI at the top-center of your screen
- Sarvam AI speech-to-text with auto language detection
- Auto-type at the current cursor position + clipboard copy
- System tray icon (no taskbar clutter)

## Requirements

- Node.js 18+
- A Sarvam AI API key
- Microphone access
- **macOS:** Accessibility permissions (for auto-type)
- **Windows:** Standard user permissions (auto-type uses simulated keystrokes)

## Get a Sarvam API Key

1. Sign up at [https://www.sarvam.ai/](https://www.sarvam.ai/)
2. Open your dashboard and create an API key
3. Copy the key into your `.env` file

## Setup

```bash
cd crispr
npm install
cp .env.example .env
```

Edit `.env`:

```env
SARVAM_API_KEY=your_actual_api_key_here
```

## Run

```bash
npm start
```

Development mode (opens DevTools):

```bash
npm run dev
```

## Usage

1. Launch CrispR — it lives in the system tray
2. Click into any text field (browser, editor, chat app, etc.)
3. **Hold Right Alt + M** and speak
4. **Release either key** — CrispR transcribes and types the text

The floating bar shows:

- **Listening...** while recording
- **Transcribing...** while calling Sarvam
- **Done ✓** briefly on success

## Hotkey

Default: **Right Alt + M** or **Ctrl + Shift + M** (hold chord, release any key to stop)

> **Windows note:** Some keyboards use AltGr for Right Alt, which can block Alt+M. Use **Ctrl+Shift+M** if Alt+M does not respond.

Hotkey detection uses `uiohook-napi` for low-level key hold/release events.

## Auto-type & Permissions

### macOS

Auto-type requires **Accessibility** access:

1. Open **System Settings → Privacy & Security → Accessibility**
2. Add **Electron** (or **CrispR** if packaged) and enable it
3. Restart the app

Without this, text is still copied to your clipboard.

### Windows

Auto-type copies text to the clipboard and simulates **Ctrl+V** (or **Cmd+V** on macOS) via `uiohook-napi`. No Visual Studio or native build tools required.

## Project Structure

```
crispr/
├── main.js              # Electron main process
├── preload.js           # Secure IPC bridge
├── renderer/
│   └── index.html       # Floating bar UI
├── src/
│   ├── hotkey.js        # Global hotkey hold/release detection
│   ├── recorder.js      # Audio recording logic
│   ├── sarvam.js        # Sarvam API integration
│   └── typer.js         # Auto-type + clipboard injection
├── .env                 # SARVAM_API_KEY
└── package.json
```

## IPC Channels

| Direction | Channel | Purpose |
|-----------|---------|---------|
| main → renderer | `recording-start` | Begin recording + show bar |
| main → renderer | `recording-stop` | Stop recording |
| main → renderer | `transcribing` | Show transcribing state |
| main → renderer | `done` | Show success flash |
| main → renderer | `error` | Show error state |
| renderer → main | `audio-captured` | Send recorded audio for transcription |
| renderer → main | `recording-failed` | Reset state when mic/recording fails |

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "SARVAM_API_KEY is not configured" | Add your key to `.env` and restart |
| Mic not working | Allow microphone access when prompted |
| Text not typed (macOS) | Grant Accessibility permissions |
| No UI / hotkeys dead | Quit all CrispR instances and restart. Tray → **Show Bar**. Check terminal for `renderer ready`. |
| Empty transcript | Speak louder/closer to the mic; hold the key longer |

## Tech Stack

- Electron
- Sarvam AI Speech-to-Text API (`saarika:v2.5`, `language_code: unknown`)
- `uiohook-napi` for global hotkeys and simulated paste (Ctrl/Cmd+V)
- Web Audio API / MediaRecorder for capture

## License

MIT
