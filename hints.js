(() => {
  if (window.ankiHints) return;
  let layer, hints = [];
  function clear() {
    layer?.remove();
    hints = [];
  }
  function overlay() {
    clear();
    layer = document.createElement("div");
    layer.style.cssText = "all:initial;position:fixed;inset:0;pointer-events:none;z-index:2147483647";
    document.body.append(layer);
    return layer.attachShadow({mode:"open"});
  }

  function show(region = "") {
    const root = overlay();
    const alphabet = region ? "hjklwxz" : "hjklw";
    const selector = 'a[href],button,input:not([type=hidden]),select,textarea,[onclick],[role=button],[role=link],details,summary';
    for (const el of document.querySelectorAll(selector)) {
      if (el.matches(":disabled") || el.closest('[inert],[aria-disabled=true]')) continue;
      const details = el.matches("details");
      // A missing summary is rendered inside the browser's private shadow tree.
      if (details && el.querySelector(":scope > summary")) continue;
      if (el.matches("summary") && el.parentElement?.matches("details") &&
          el.parentElement.querySelector(":scope > summary") !== el) continue;
      let r = el.getBoundingClientRect();
      // Yomitan hides the summary text with font-size:0 and draws a
      // clickable ::before arrow above the inline box's baseline.
      if (el.matches("summary") && !r.height && r.width) {
        const arrow = getComputedStyle(el, "::before");
        if (arrow.content === "none" || arrow.content === "normal") continue;
        const height = parseFloat(arrow.lineHeight) || parseFloat(arrow.fontSize);
        if (!height) continue;
        const left = r.left + (parseFloat(arrow.marginLeft) || 0);
        r = new DOMRect(left, r.top - height * 0.8, r.right - left, height);
      }
      const x = Math.max(0,r.left), y = Math.max(0,r.top);
      const right = Math.min(innerWidth,r.right);
      // Only the heading is a target, even when an open section fills the page.
      const style = getComputedStyle(el);
      let bottom = Math.min(innerHeight,r.bottom);
      if (details) {
        const height = parseFloat(style.lineHeight) || 1.2 * parseFloat(style.fontSize);
        bottom = Math.min(bottom,r.top + height);
      }
      if (right <= x || bottom <= y || style.opacity === "0") continue;
      const midY = (y+bottom)/2;
      const hit = document.elementFromPoint((x+right)/2,midY);
      // A link inside a summary can occupy its midpoint. Keep both targets.
      if (el.matches("summary") && el.contains(hit)) {
        if (!el.parentElement?.matches("details") && !el.matches("[onclick]")) continue;
      } else if (hit?.closest(selector) !== el) continue;
      hints.push({el,x,y});
    }
    let length = 1;
    while (alphabet.length ** length < hints.length) length++;
    hints.forEach((hint,i) => {
      let code = "";
      for (let n=0; n<length; n++) {
        code = alphabet[i % alphabet.length] + code;
        i = Math.floor(i/alphabet.length);
      }
      code = region + code;
      // Keep a link inside the heading from covering its disclosure label.
      const heading = hint.el.parentElement?.closest("summary");
      if (heading && hints.some(h => h.el === heading && Math.abs(h.y-hint.y)<22 &&
          Math.abs(h.x-hint.x)<12*length+10)) hint.x += 12*length+12;
      const tag = document.createElement("span");
      tag.style.cssText = `position:absolute;left:${Math.min(innerWidth-12*code.length-10,hint.x)}px;
        top:${Math.min(innerHeight-23,hint.y)}px;background:#ffdf71;color:#251b00;
        border:1px solid #735400;border-radius:4px;padding:1px 4px;
        font:bold 14px/18px monospace;text-transform:uppercase;box-shadow:0 2px 4px #0004`;
      tag.textContent = code;
      root.append(tag);
      Object.assign(hint,{code,tag});
    });
    return hints.map(h => h.code);
  }

  function filter(prefix) {
    const matches = hints.filter(h => h.code === prefix);
    if (matches.length) {
      const el = matches[0].el;
      clear();
      if (el.isConnected) {
        if (el.matches("input,textarea,select,[contenteditable]")) el.focus();
        if (el.matches("details")) el.open = !el.open;
        else el.click();
      }
      return;
    }
    for (const h of hints) {
      h.tag.hidden = !h.code.startsWith(prefix);
      h.tag.textContent = h.code.slice(prefix.length);
    }
  }

  window.ankiHints = {show, clear, filter};
})();
