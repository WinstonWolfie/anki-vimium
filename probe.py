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
view=QWebEngineView()
view.resize(800,600);view.show()
content=type('Content',(),{'body':''})()
addon['inject'](content,object.__new__(Reviewer))
def ready(ok):
 view.page().runJavaScript("""
 (()=>{
 const press=key=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key,cancelable:true}));
 const free = [...'fJK/nN'].every(press);
 press('F');press('h');press('j');
 const result=[free,window.clicked];
 press('j');result.push(scrollY);
 press('g');press('g');result.push(scrollY);
 document.querySelector('input').focus();result.push(press('j'));
 return JSON.stringify(result)
 })()
 """,done)
def done(value):
 print('RESULT',value,flush=True)
 app.exit(0 if value=='[true,1,75,0,true]' else 1)
view.loadFinished.connect(ready)
view.setHtml('<!doctype html><body style="height:3000px">'+''.join(f'<button onclick="window.clicked={i}">link</button>' for i in range(9))+'<input>'+content.body)
QTimer.singleShot(8000,lambda:app.exit(2))
sys.exit(app.exec())
