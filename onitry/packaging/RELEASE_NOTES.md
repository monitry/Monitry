Onitry is free. You bring your own Anthropic API key. There is no account and no Onitry server.

**Full Focus** watches your screen while you work on a task you name, and nudges you back when you drift.

## Download

| File | For |
| --- | --- |
| `Onitry-apple-silicon.dmg` | Macs with an M-series chip (M1 and later) |
| `Onitry-intel.dmg` | Macs with an Intel processor |

Not sure which? Apple menu → About This Mac shows the chip. Made for macOS 11 (Big Sur) and later. Every build is checked
automatically on macOS 15 (Intel) and macOS 26 (Apple Silicon): it starts, builds its window and takes a screenshot.

`SHA256SUMS.txt` has the checksums. To check a download: `shasum -a 256 ~/Downloads/Onitry-*.dmg`.

## Install

1. Open the `.dmg` and drag **Onitry** onto **Applications**.
2. Open Onitry from Applications. **macOS refuses the first time**, because the app is not notarized by Apple.
   - macOS 14 and earlier: Control-click Onitry, choose **Open**, then **Open** again.
   - macOS 15 and later: try to open it once, then go to **System Settings → Privacy & Security**, scroll down and press
     **Open Anyway**.
3. Press **Set Key** and paste your Anthropic API key (it is saved in the macOS Keychain). Set a monthly spend limit in the
   Anthropic Console too.
4. Type your task and press **Start Monitoring**. macOS asks for **Screen Recording**: allow Onitry, then quit Onitry
   and open it again.

The full guide, with troubleshooting, is the Docs page on the Onitry website.

## What it does

- Checks your main display about every 10 seconds at first, stretching to about every 2 minutes while you stay on task,
  and back to every 10 seconds when you drift.
- A silent notification, or, when the AI decides you need it, a red popup with the reminder read aloud. Closing the popup early takes a
  typing challenge; it closes by itself after 90 seconds. "Not actually off task?" (or **Flag last as wrong**) corrects it.
- Pause (10 minutes), a grace period after a popup, and no checks after 5 minutes without mouse or keyboard.
- A spending limit per session ($3 unless you change it in **Configure**), from the app's own cost estimate.
- A summary when you stop: time, percent on task, a timeline, interruptions and the estimated cost.

## Cost and privacy

- Uses Claude Haiku 4.5 on your key. A calm hour is about 36 checks, roughly $0.09; a distracted hour costs more,
  around $0.20. These are estimates.
- Each check sends one JPEG of your main display, your task, the last lines of the session log and short notes to
  Anthropic. No screenshot is ever written to disk. Settings and the log are in `~/Library/Application Support/Onitry`.

## Known limits

- Not notarized (see Install). After installing a new version macOS may ask again for Screen Recording and for the
  Keychain item; if checks only see the desktop, switch Onitry off and on under Screen Recording.
- The first big reminder may make macOS ask whether Onitry may control System Events; allow it so the popup comes to the
  front.
- Main display only. macOS only.
- The link to the Timecheck browser extension works with the copy of Timecheck loaded from source, not the Chrome Web
  Store version.

Bugs and ideas: GitHub Issues on this repository. Please leave out screenshots and private details.
