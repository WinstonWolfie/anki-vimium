from pathlib import Path

from aqt import gui_hooks, mw
from aqt.deckbrowser import DeckBrowser
from aqt.overview import Overview
from aqt.reviewer import Reviewer

screens = (DeckBrowser, Overview, Reviewer)
script = Path(__file__).with_name("navigation.js").read_text(encoding="utf8")


def inject(content, context):
    if isinstance(context, screens):
        content.body += f"<script>{script}</script>"


def reset(card):
    mw.web.eval("window.ankiVimiumReset?.()")


gui_hooks.webview_will_set_content.append(inject)
gui_hooks.reviewer_did_show_question.append(reset)
gui_hooks.reviewer_did_show_answer.append(reset)
