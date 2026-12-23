(() => {
  if (window.ankiVimiumReset) return;
  const alphabet = "hjklwxz";
  let layer, hints, prefix, timer, pending, help;

  function reset() {
    clearTimeout(timer);
    pending = help = false;
    layer?.remove();
    layer = hints = null;
    prefix = "";
  }
  window.ankiVimiumReset = reset;
  reset();

  function overlay() {
    reset();
    layer = document.createElement("div");
    layer.style.cssText = "all:initial;position:fixed;inset:0;pointer-events:none;z-index:2147483647";
    document.body.append(layer);
    return layer.attachShadow({mode:"open"});
  }

  function panel(text) {
    const root = overlay();
    const box = document.createElement("div");
    box.style.cssText = `position:absolute;bottom:18px;left:50%;transform:translateX(-50%);
      background:#172132;color:white;font:15px/1.7 monospace;white-space:pre-wrap;
      width:max-content;max-width:85vw;border-radius:10px;padding:12px 20px;
      box-shadow:0 4px 18px #0004`;
    box.textContent = text;
    root.append(box);
  }

  function showHints() {
    const root = overlay();
    hints = [];
    const selector = 'a[href],button,input:not([type=hidden]),select,textarea,[onclick],[role=button],[role=link],summary';
    for (const el of document.querySelectorAll(selector)) {
      if (el.matches(":disabled") || el.closest('[inert],[aria-disabled=true]')) continue;
      const r = el.getBoundingClientRect();
      const x = Math.max(0,r.left), y = Math.max(0,r.top);
      const right = Math.min(innerWidth,r.right), bottom = Math.min(innerHeight,r.bottom);
      if (right <= x || bottom <= y || getComputedStyle(el).opacity === "0") continue;
      const hit = document.elementFromPoint((x+right)/2,(y+bottom)/2);
      if (hit?.closest(selector) !== el) continue;
      hints.push({el,x,y});
    }
    if (!hints.length) {
      panel("No visible links or controls");
      timer = setTimeout(reset,1200);
      return;
    }
    let length = 1;
    while (alphabet.length ** length < hints.length) length++;
    hints.forEach((hint,i) => {
      let code = "";
      for (let n=0; n<length; n++) {
        code = alphabet[i % alphabet.length] + code;
        i = Math.floor(i/alphabet.length);
      }
      const tag = document.createElement("span");
      tag.style.cssText = `position:absolute;left:${Math.min(innerWidth-12*length-10,hint.x)}px;
        top:${Math.min(innerHeight-23,hint.y)}px;background:#ffdf71;color:#251b00;
        border:1px solid #735400;border-radius:4px;padding:1px 4px;
        font:bold 14px/18px monospace;text-transform:uppercase;box-shadow:0 2px 4px #0004`;
      tag.textContent = code;
      root.append(tag);
      Object.assign(hint,{code,tag});
    });
  }

  function narrow(key) {
    prefix = key === "Backspace" ? prefix.slice(0,-1) : prefix + key.toLowerCase();
    const matches = hints.filter(h => h.code.startsWith(prefix));
    if (!matches.length) return reset();
    if (matches[0].code === prefix) {
      const el = matches[0].el;
      reset();
      if (el.isConnected) {
        if (el.matches("input,textarea,select,[contenteditable]")) el.focus();
        el.click();
      }
      return;
    }
    for (const h of hints) {
      h.tag.hidden = !h.code.startsWith(prefix);
      h.tag.textContent = h.code.slice(prefix.length);
    }
  }

  const commands = {
    j: () => scrollBy(0,75), k: () => scrollBy(0,-75),
    h: () => scrollBy(-75,0), l: () => scrollBy(75,0),
    G: () => scrollTo(scrollX,document.scrollingElement.scrollHeight),
    F: showHints,
    "?": () => {
      panel("Vimium for Anki\n\nh j k l   Scroll left, down, up, right\ngg G      Top, bottom\nF         Follow a hint\nEsc       Dismiss or leave a field");
      help = true;
    }
  };

  window.addEventListener("keydown", e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.defaultPrevented) return;
    const key = e.key;
    if (key === "Shift") return;
    const target = e.composedPath()[0];
    const editing = target.isContentEditable || target.matches?.("input,textarea,select,[role=textbox]");
    if (editing && key !== "Escape") return;
    const top = pending && key === "g";
    pending = false;
    if (key === "Escape") {
      reset();
      if (editing) target.blur();
    } else if (hints) {
      if (!e.repeat) narrow(key);
    } else if (help) {
      reset();
    } else if (top) {
      scrollTo(scrollX,0);
    } else if (key === "g") {
      clearTimeout(timer);
      pending = true;
      timer = setTimeout(() => pending=false,800);
    } else if (Object.hasOwn(commands,key)) {
      if (!e.repeat || "hjkl".includes(key)) commands[key]();
    } else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  },true);
  for (const event of ["resize","scroll","blur","pointerdown"])
    window.addEventListener(event,reset);
})();
