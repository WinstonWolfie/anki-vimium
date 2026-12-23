import pathlib; folder=pathlib.Path.cwd()
import sys
sys.path.insert(0,r'C:\Program Files\Anki\app_packages')
import os; os.chdir(sys.path[0]); sys.path.extend(['win32','win32/lib','pywin32_system32','Pythonwin']); os.add_dll_directory(os.path.abspath('pywin32_system32'))
from aqt import gui_hooks
from aqt.reviewer import Reviewer
from aqt.main import AnkiQt
import anki.lang; anki.lang.set_lang('en_US')
import runpy
addon=runpy.run_path(str(folder/'__init__.py'))
from aqt.qt import QApplication,QWebEngineView,QTimer
app=QApplication(['test'])
from types import SimpleNamespace
from aqt.webview import AnkiWebView
from aqt.qt import QWebEnginePage
assert hasattr(AnkiWebView, "evalWithCallback")
context = object.__new__(Reviewer)

class Page(QWebEnginePage):
    def javaScriptConsoleMessage(self, level, message, line, source):
        if message.startswith("vimium:"):
            addon["message"]((False,None),message,context)
        else:
            print(message, flush=True)

class View(QWebEngineView):
    def __init__(self):
        super().__init__()
        self.setPage(Page(self))
        self.resize(800,600)
        self.show()

    def eval(self, script):
        self.page().runJavaScript(script)

    def evalWithCallback(self, script, callback):
        self.page().runJavaScript(script,callback)

main, top, bottom = View(), View(), View()
settings = {"keys":{"down":"p","up":""}}
addon["inject"].__globals__["mw"] = SimpleNamespace(
    web=main,toolbarWeb=top,bottomWeb=bottom,
    addonManager=SimpleNamespace(getConfig=lambda name: settings))
content=SimpleNamespace(body="")
addon["inject"](content,context)
buttons=''.join(f'<button onclick="window.clicked={i}">link</button>' for i in range(9))
loaded=[]
def ready(ok):
    loaded.append(ok)
    if len(loaded)==3 and all(loaded):
        main.eval("""
        window.pycmd = message => console.log(message);
        window.press = key => document.activeElement.dispatchEvent(
            new KeyboardEvent('keydown',{key,cancelable:true}));
        window.free = [...'fJK/nNjk'].every(press);
        [...'Fhj'].forEach(press);
        """)
        QTimer.singleShot(350,toolbar)

def toolbar():
    main.eval("[...'Fxh'].forEach(press)")
    QTimer.singleShot(350,lower)

def lower():
    main.eval("[...'Fzj'].forEach(press)")
    QTimer.singleShot(350,scroll)

def scroll():
    main.eval("press('p');press('p')")
    QTimer.singleShot(400,back)

def back():
    main.eval("window.distance=scrollY;press('g');press('g')")
    QTimer.singleShot(400,check)

def check():
    main.evalWithCallback("""
    document.querySelector('input').focus();
    [free,window.clicked,distance,scrollY,press('p')]
    """,lambda result: top.evalWithCallback("window.clicked", lambda t:
        bottom.evalWithCallback("window.clicked", lambda b: done(result,t,b))))

def done(result,t,b):
    print('RESULT',result,t,b,flush=True)
    if result != [True,1,150,0,True] or t != 0 or b != 1:
        app.exit(1)
        return
    main.evalWithCallback("""
    (() => {
      document.body.innerHTML = `
        <details id="outer"><summary><a href="#" style="display:block">Latin</a></summary>
          <details id="inner">Etymology</details>
        </details>
        <details hidden>Hidden</details>`;
      const outer = document.querySelector("#outer"), inner = document.querySelector("#inner");
      const counts = [];
      function choose(key) {
        counts.push(ankiHints.show().length);
        ankiHints.filter(key);
      }
      choose("h");
      const opened = outer.open;
      choose("k");
      const nested = inner.open;
      choose("k");
      choose("h");
      return [...counts, opened, nested, inner.open, outer.open];
    })()
    """, details_done)

def details_done(result):
    print("DETAILS",result,flush=True)
    if result != [2,3,3,3,True,True,False,False]:
        app.exit(1)
        return
    main.evalWithCallback("""
    (() => {
      document.body.innerHTML = `<style>
        details {display:inline}
        summary {display:inline;font-size:0}
        summary::before {content:"\u25b8";display:inline-block;width:1.1em;
                         margin-left:.3rem;font-size:.85rem}
      </style>Definition <details><summary>Examples</summary><div>Example</div></details>`;
      const section = document.querySelector("details");
      const result = [document.querySelector("summary").getBoundingClientRect().height];
      for (let i=0; i<2; i++) {
        result.push(ankiHints.show().length);
        ankiHints.filter("h");
        result.push(section.open);
      }
      return result;
    })()
    """, arrow_done)

def arrow_done(result):
    print("CSS ARROW",result,flush=True)
    app.exit(0 if result == [0,1,True,1,False] else 1)

for view,html in [(top,buttons[:buttons.index('</button>')+9]),(bottom,'<button>one</button><button onclick="window.clicked=1">two</button>'),(main,buttons+'<input>'+content.body)]:
    view.loadFinished.connect(ready)
    view.setHtml('<!doctype html><body style="height:3000px">'+html)
QTimer.singleShot(8000,lambda:app.exit(2))
sys.exit(app.exec())
