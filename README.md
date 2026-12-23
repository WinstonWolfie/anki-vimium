# Vimium for Anki

Navigate decks and review cards with Vim-style keys. Press **Shift+F** to label visible links and controls, then type a label to activate it. Lowercase **f** stays available for filtered decks.

## Install

[Download Vimium.ankiaddon](https://github.com/WinstonWolfie/anki-vimium/releases/latest/download/Vimium.ankiaddon). In Anki Desktop, open Tools > Add-ons > Install from file, select
Vimium.ankiaddon and restart Anki. Click the main pane if focus is elsewhere.
Press ? for help. Disable the add-on from Tools > Add-ons to turn it off.

## Shortcuts

| Keys | Action |
| --- | --- |
| F (Shift+F) | Show hints. Type the displayed letters in lowercase to activate a visible control. Backspace corrects a prefix. |
| h j k l | Scroll left, down, up, right |
| gg / G | Jump to the top / bottom |
| Esc | Cancel hints, dismiss help, or blur a field |

Works in the main deck list, overview and review web page. The native menus,
separate bottom bar, editor, Browser and embedded frames are outside its scope.
Use normal Anki keys for showing answers and grading. Custom card scripts or
other add-ons using the same keys may conflict.

## Build and test

To rebuild, zip __init__.py, navigation.js and manifest.json at archive root
and use the .ankiaddon extension. The Windows smoke test uses the Python
runtime bundled with Anki 26.9.5 at its default location. Run ./run.ps1 probe.py
in this directory. It loads synthetic HTML without opening a collection.
