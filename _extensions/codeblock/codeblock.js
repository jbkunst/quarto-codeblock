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
      const first = root.querySelector(".cb-mark");
      if (!tooltip || !first || !note || !root.offsetWidth) return;
      const bounds = root.getBoundingClientRect();
      const scale = bounds.width / root.offsetWidth;
      if (!scale) return;
      const line = first.getBoundingClientRect();
      const top = (line.top - bounds.top) / scale;
      note.style.top = (top >= note.offsetHeight + 10
        ? top - note.offsetHeight - 8
        : (line.bottom - bounds.top) / scale + 8) + "px";
    }
    if (tooltip) {
      pane.addEventListener("scroll", positionNote, {passive: true});
      window.addEventListener("resize", positionNote);
    }
    function show(step) {
      notes.forEach((note, i) => { note.hidden = i !== step; });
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
