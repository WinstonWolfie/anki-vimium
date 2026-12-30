# Vimium for Anki

Navigate decks and review cards with Vim-style keys. Press **Shift+F** to label visible links and controls, then type a label to activate it. Lowercase **f** stays available for filtered decks.

## Install

**[Install from AnkiWeb](https://ankiweb.net/shared/info/687464417)**

In Anki Desktop, open **Tools > Add-ons > Get Add-ons**, enter `687464417`, and restart Anki.

For a manual install, [download Vimium.ankiaddon](https://github.com/WinstonWolfie/anki-vimium/releases/latest/download/Vimium.ankiaddon), select it under **Tools > Add-ons > Install from file**, and restart Anki.

Click the main pane if focus is elsewhere.
Press ? for help.

## Shortcuts

| Keys | Action |
| --- | --- |
| `F` (`Shift+F`) | Show hints. Type the displayed letters in lowercase to activate a visible control. Backspace corrects a prefix. |
| `h` `j` `k` `l` | Scroll left, down, up, right |
| `gg` / `G` | Jump to the top / bottom |
| `Esc` | Cancel hints or dismiss help |

## Configuration

Open **Tools > Add-ons > Vimium for Anki > Config**. Scrolling defaults to
75 pixels per press with a 160 ms animation. See [settings](config.md) for
remapping and disabling commands. Restart Anki after saving.

## Build and test

To rebuild, zip `__init__.py`, `navigation.js`, `hints.js`, `config.json`, `config.md` and `manifest.json` at archive root
and use the .ankiaddon extension. The Windows smoke test uses the Python
runtime bundled with Anki 26.9.5 at its default location. Run ./run.ps1 probe.py
in this directory. It loads synthetic HTML without opening a collection.

Vibed with GPT-6.3 Astra.
