<p align="center">
  <img src="icon.png" width="96" height="96" alt="">
</p>

<h1 align="center">Arvudoro</h1>

<p align="center">
  The pomodoro timer whose breaks make you move.<br>
  <a href="https://github.com/samoaste/arvudoro/releases/latest">Download</a> ·
  <a href="README.pt-BR.md">Português</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center">
  <a href="https://github.com/samoaste/arvudoro/actions/workflows/ci.yml"><img src="https://github.com/samoaste/arvudoro/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/samoaste/arvudoro/releases/latest"><img src="https://img.shields.io/github/v/release/samoaste/arvudoro" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/samoaste/arvudoro" alt="MIT license"></a>
</p>

Each break is a short kettlebell workout: nine moves shown together in an
animated grid, done back to back as one set, then rest and repeat for three
sets. Free and open source.

<p align="center">
  <img src="docs/demo.gif" alt="Animated demonstrations of a kettlebell swing, clean and press, goblet squat and pullover" width="720">
</p>

<p align="center">
  <img src="docs/screenshots/timer-light.png" width="200" alt="Focus timer">
  <img src="docs/screenshots/break.png" width="200" alt="Break workout grid">
  <img src="docs/screenshots/rest.png" width="200" alt="Resting between sets">
  <img src="docs/screenshots/stats.png" width="200" alt="Stats">
</p>

## Features

- **Timer**: focus, short break, long break and rounds; tray icon with
  progress, desktop notifications, sounds, always-on-top, auto-start options.
- **Kettlebell breaks**: every break is a circuit of nine moves (row, clean,
  swing, squat, curl, triceps, pullover or floor press, halo or sit-up,
  push-up or press), each with an animated demonstration and form cues.
  Tap a move to see it large.
- **Sets, not timers**: go through the whole grid, tap *Set done*, rest, and
  start the next set (three by default). The workout stays open if the break
  clock runs out before you finish.
- **Variety**: 23 moves across nine slots; every slot changes from one break
  to the next.
- **Stats**: pomodoros, focus minutes, reps and your day streak.
- **English and Brazilian Portuguese**, dark and light themes, system font.
- **Private**: no account, no telemetry; everything stays on your computer
  ([privacy](PRIVACY.md)).

Keyboard: <kbd>Space</kbd> start/pause · <kbd>S</kbd> skip · <kbd>R</kbd>
restart phase · <kbd>Enter</kbd> set done / next set · <kbd>Esc</kbd> close the workout · <kbd>Ctrl</kbd>+<kbd>1</kbd>/<kbd>2</kbd>/<kbd>,</kbd>
timer, stats, settings.

## Download

Get the latest build for Linux, macOS or Windows from
[Releases](https://github.com/samoaste/arvudoro/releases/latest). Installed
apps update themselves.

| OS | File | Notes |
|---|---|---|
| Linux | `arvudoro-<version>-linux-x86_64.tar.gz` (or `arm64`) | Easiest without root: the one-line install below. Needs `webkit2gtk-4.1` (preinstalled on Ubuntu 22.04+, Fedora 38+). |
| macOS 14+ | `arvudoro-<version>.zip` / `.dmg` | Not notarized yet: right-click → Open the first time. |
| Windows 10/11 | `arvudoro-<version>-win.zip` | Extract and run `arvudoro.exe`. Beta. |

Install on any Linux for your user only (into `~/.local`, no root; run it again to update):

```sh
curl -fsSL https://raw.githubusercontent.com/samoaste/arvudoro/main/packaging/linux/install.sh | sh
```

Uninstall with the same command followed by `-s -- --uninstall`.

## Develop

Arvudoro is a [tinyjs](https://tinyjs.app) app: a txiki.js backend and a
native webview, about 10 MB shipped.

```sh
curl -fsSL https://tinyjs.app/install | sh   # once
tinyjs dev       # run with hot reload
npm test         # workout and catalog tests (Node 22+)
tinyjs build     # package for the current OS
```

```
src/main.js                backend: timer state machine, tray, notifications, SQLite stats
src/frontend/app.js        UI: views, workout sheet, settings, stats
src/frontend/rig.js        stick-figure rig: forward kinematics, kettlebell, keyframe player
src/frontend/exercises.js  kettlebell catalog by slot (poses, reps, cues in en/pt)
src/frontend/rotation.js   workout picking rules
dev/                       browser previews, GIF and social-image generators
packaging/                 distribution channels and release checklist
```

Adding an exercise is adding data, not drawing: see
[CONTRIBUTING.md](CONTRIBUTING.md).

## Support

Arvudoro is free. If it keeps you moving, you can
[buy me a coffee](https://buymeacoffee.com/samoaste).

## Health note

The exercises are general fitness movements, not medical advice. Move within
your limits and stop if something hurts.

## License

[MIT](LICENSE). Sounds and animations are original to this project.
