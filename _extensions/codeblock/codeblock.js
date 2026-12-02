(() => {
  function init(root) {
    const code = root.querySelector("pre code");
    if (!code) return; // Inline reference samples have no source pane.
    const size = document.createElement("small");
    size.className = "cb-size";
    size.textContent = "Code · " + getComputedStyle(code).fontSize;
    root.firstElementChild.after(size);
    let lines = Array.from(code.children).filter(el => el.tagName === "SPAN");
    if (!lines.length) {
      lines = code.textContent.replace(/\n$/, "").split("\n").map(text => {
        const line = document.createElement("span");
        line.textContent = text || " ";
        return line;
      });
      code.replaceChildren(...lines.flatMap((line, index) => index ? ["\n", line] : [line]));
    }
    lines.forEach(line => line.classList.add("cb-line"));
    const notes = Array.from(root.querySelectorAll(".cb-note"));
    const pane = root.querySelector("pre");
    const tooltip = root.dataset.annotation === "tooltip";
    const anchors = tooltip ? notes.map((note, i) => {
      const button = document.createElement("button");
      button.className = "cb-anchor";
      button.type = "button";
      button.textContent = String(i + 1);
      button.setAttribute("aria-label", "Annotation " + (i + 1) + ": " + note.textContent.trim());
      lines[Number(note.dataset.first) - 1].before(button);
      const number = document.createElement("strong");
      number.textContent = (i + 1) + ". ";
      note.prepend(number);
      return button;
    }) : [];
    function positionBlock() {
      if (root.dataset.coverage !== "block") return;
      const selected = code.querySelectorAll(".cb-mark");
      const bounds = code.getBoundingClientRect();
      if (!selected.length || !bounds.width || !code.offsetWidth) return;
      const scale = bounds.width / code.offsetWidth;
      const first = selected[0].getBoundingClientRect();
      const last = selected[selected.length - 1].getBoundingClientRect();
      code.style.setProperty("--cb-block-top", (first.top - bounds.top) / scale + "px");
      code.style.setProperty("--cb-block-height", (last.bottom - first.top) / scale + "px");
    }
    if (root.dataset.coverage === "block") new ResizeObserver(positionBlock).observe(code);
    function positionNote() {
      const note = root.querySelector(".cb-note:not([hidden])");
      const first = anchors[notes.indexOf(note)];
      if (!tooltip || !first || !note || !root.offsetWidth) return;
      const bounds = root.getBoundingClientRect();
      const scale = bounds.width / root.offsetWidth;
      if (!scale) return;
      const line = first.getBoundingClientRect();
      const top = (line.top - bounds.top) / scale;
      note.style.top = ((line.top / scale) >= note.offsetHeight + 12
        ? top - note.offsetHeight - 12
        : (line.bottom - bounds.top) / scale + 8) + "px";
    }
    if (tooltip) {
      pane.addEventListener("scroll", positionNote, {passive: true});
      window.addEventListener("resize", positionNote);
    }
    function show(step) {
      notes.forEach((note, i) => { note.hidden = i !== step; });
      anchors.forEach((button, i) => button.setAttribute("aria-pressed", String(i === step)));
      const note = notes[step];
      root.classList.toggle("cb-active", !!note);
      lines.forEach((line, i) => line.classList.toggle("cb-mark",
        !!note && i + 1 >= Number(note.dataset.first) && i + 1 <= Number(note.dataset.last)));
      const first = root.querySelector(".cb-mark");
      if (first) {
        const bounds = pane.getBoundingClientRect();
        if (bounds.height) {
          pane.scrollTop += (first.getBoundingClientRect().top - bounds.top) *
            pane.offsetHeight / bounds.height - pane.clientHeight / 3;
        }
        positionBlock();
        positionNote();
      }
    }
    const deck = window.Reveal;
    if (deck && root.closest(".reveal .slides")) {
      const triggers = notes.map(() => {
        const trigger = document.createElement("span");
        trigger.className = "fragment cb-trigger";
        root.append(trigger);
        return trigger;
      });
      anchors.forEach((anchor, i) => anchor.addEventListener("click", () => {
        const {h, v} = deck.getIndices(root.closest("section"));
        deck.slide(h, v, Number(triggers[i].dataset.fragmentIndex));
      }));
      const sync = () => show(triggers.filter(n => n.classList.contains("visible")).length - 1);
      for (const event of ["ready", "fragmentshown", "fragmenthidden", "slidechanged", "resize", "slidetransitionend"])
        deck.on(event, sync);
      if (deck.isReady()) deck.sync();
      sync();
    } else {
      let step = -1;
      const back = document.createElement("button");
      const next = document.createElement("button");
      back.textContent = "←"; next.textContent = "→";
      back.setAttribute("aria-label", "Previous step");
      next.setAttribute("aria-label", "Next step");
      function go(value) {
        step = value;
        show(step);
        back.disabled = step < 0;
        next.disabled = step === notes.length - 1;
      }
      anchors.forEach((anchor, i) => anchor.addEventListener("click", () => go(i)));
      back.onclick = () => go(step - 1);
      next.onclick = () => go(step + 1);
      root.append(back, next);
      go(-1);
    }
  }
  const mount = () => document.querySelectorAll(".cb-viewer").forEach(init);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
