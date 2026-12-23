((config) => {
  if (window.ankiVimiumReset) return;
  let layer, codes, timer, help, waiting, prefix, queued;
  const hints = window.ankiHints;
  function reset() {
    clearTimeout(timer);
    if (codes) pycmd("vimium:clear");
    hints.clear();
    codes = null;
    waiting = help = false;
    queued = [];
    layer?.remove();
    prefix = "";
  }
  window.ankiVimiumReset = () => { stopScroll(); reset(); };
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
    stopScroll();
    reset();
    codes = hints.show();
    waiting = true;
    timer = setTimeout(() => window.ankiVimiumBars([]), 800);
    pycmd("vimium:show");
  }

  window.ankiVimiumBars = labels => {
    if (!waiting) return;
    waiting = false;
    clearTimeout(timer);
    codes.push(...labels);
    if (!codes.length) {
      panel("No visible links or controls");
      timer = setTimeout(reset,1200);
      return;
    }
    for (const key of queued) {
      if (codes) narrow(key);
    }
  };

  function narrow(key) {
    if (waiting) return queued.push(key);
    prefix = key === "Backspace" ? prefix.slice(0,-1) : prefix + key.toLowerCase();
    if (!codes.some(code => code.startsWith(prefix))) return reset();
    pycmd("vimium:filter:" + prefix);
    hints.filter(prefix);
    if (codes?.includes(prefix)) reset();
  }

  let frame, destX, destY;
  const step = Math.max(1, Number(config.scroll_pixels) || 75);
  function stopScroll() {
    cancelAnimationFrame(frame);
    frame = null;
  }
  function move(dx, dy, edge) {
    const doc = document.scrollingElement;
    const x = scrollX, y = scrollY;
    const maxY = doc.scrollHeight - doc.clientHeight;
    destX = Math.max(0, Math.min(doc.scrollWidth-doc.clientWidth, (frame ? destX : x)+dx));
    destY = edge ?? Math.max(0, Math.min(maxY, (frame ? destY : y)+dy));
    stopScroll();
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, Math.max(0, (now-start)/160));
      const ease = 1 - (1-t)**3;
      scrollTo({left:x+(destX-x)*ease, top:y+(destY-y)*ease, behavior:"instant"});
      frame = t < 1 ? requestAnimationFrame(tick) : null;
    }
    if (config.smooth_scroll && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      frame = requestAnimationFrame(tick);
    else tick(start+160);
  }
  const actions = {
    left: () => move(-step,0), down: () => move(0,step),
    up: () => move(0,-step), right: () => move(step,0),
    top: () => move(0,0,0),
    bottom: () => move(0,0,document.scrollingElement.scrollHeight-document.scrollingElement.clientHeight),
    hints: showHints,
    help: () => {
      const rows = bindings.map(([key,name]) => key.padEnd(8) + name);
      panel(["Vimium for Anki", "", ...rows, "Esc     Dismiss or leave a field"].join("\n"));
      help = true;
    }
  };
  const bindings = Object.entries(config.keys).filter(([name,key]) =>
    Object.hasOwn(actions,name) && typeof key === "string" && /^\S{1,2}$/.test(key)).map(([name,key]) => [key,name]);
  window.addEventListener("keydown", e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.defaultPrevented) return;
    const key = e.key;
    if (key === "Shift") return;
    const target = e.composedPath()[0];
    const editing = target.isContentEditable || target.matches?.("input,textarea,select,[role=textbox]");
    if (editing && key !== "Escape") return;
    if (key === "Escape") {
      stopScroll();
      reset();
      if (editing) target.blur();
    } else if (codes) {
      if (!e.repeat) narrow(key);
    } else if (help) {
      reset();
    } else {
      let seq = prefix + key;
      if (!bindings.some(([k]) => k.startsWith(seq))) seq = key;
      prefix = "";
      const action = bindings.find(([k]) => k === seq)?.[1];
      if (action) {
        if (!e.repeat || ["left","right","up","down"].includes(action)) actions[action]();
      } else if (bindings.some(([k]) => k.startsWith(seq))) {
        prefix = seq;
        clearTimeout(timer);
        timer = setTimeout(() => prefix="",800);
      } else return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  },true);
  window.addEventListener("scroll", () => { if (codes) reset(); });
  for (const event of ["resize","blur","pointerdown","wheel"])
    window.addEventListener(event, () => { stopScroll(); reset(); });
})
