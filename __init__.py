import json
from pathlib import Path

from aqt import gui_hooks, mw
from aqt.deckbrowser import DeckBrowser
from aqt.overview import Overview
from aqt.reviewer import Reviewer

screens = (DeckBrowser, Overview, Reviewer)
folder = Path(__file__).parent
navigation = (folder / "navigation.js").read_text(encoding="utf8")
hints = (folder / "hints.js").read_text(encoding="utf8")
defaults = json.loads((folder / "config.json").read_text())
generation = 0


def inject(content, context):
    if isinstance(context, screens):
        settings = mw.addonManager.getConfig(__name__) or {}
        config = {**defaults, **settings}
        keys = settings.get("keys")
        config["keys"] = defaults["keys"].copy()
        if isinstance(keys, dict):
            config["keys"].update(keys)
        encoded = json.dumps(config).replace("<", r"\u003c")
        content.body += f"<script>{hints}\n{navigation}({encoded});</script>"


def bars():
    return {"x": mw.toolbarWeb, "z": mw.bottomWeb}


def clear_bars(*args):
    global generation
    generation += 1
    for view in bars().values():
        view.eval("window.ankiHints?.clear()")


def show_bars():
    global generation
    generation += 1
    current = generation
    pending = {key: view for key, view in bars().items() if view.isVisible()}
    labels = []

    def ready(key, codes):
        if current != generation:
            return
        pending.pop(key)
        if isinstance(codes, list):
            labels.extend(codes)
        if not pending:
            mw.web.eval(f"window.ankiVimiumBars?.({json.dumps(labels)})")

    if not pending:
        mw.web.eval("window.ankiVimiumBars?.([])")
    for key, view in list(pending.items()):
        view.evalWithCallback(
            f"{hints}\nwindow.ankiHints.show('{key}')",
            lambda codes, key=key: ready(key, codes),
        )


def message(handled, command, context):
    if handled[0] or not isinstance(context, screens):
        return handled
    if command == "vimium:show":
        show_bars()
    elif command == "vimium:clear":
        clear_bars()
    elif command.startswith("vimium:filter:"):
        prefix = command.split(":", 2)[2]
        for view in bars().values():
            view.eval(f"window.ankiHints?.filter({json.dumps(prefix)})")
    else:
        return handled
    return (True, None)


def reset(card):
    clear_bars()
    mw.web.eval("window.ankiVimiumReset?.()")


gui_hooks.webview_will_set_content.append(inject)
gui_hooks.webview_did_receive_js_message.append(message)
gui_hooks.state_will_change.append(clear_bars)
gui_hooks.reviewer_did_show_question.append(reset)
gui_hooks.reviewer_did_show_answer.append(reset)
