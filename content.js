const VIEWER_IMAGE = "img.cursor-zoom-in, img.cursor-zoom-out";

for (const type of ["pointerdown", "mousedown", "click", "dblclick", "wheel"]) {
  window.addEventListener(
    type,
    (event) => {
      if (!(event.target instanceof Element) || !event.target.matches(VIEWER_IMAGE)) return;
      event.stopImmediatePropagation();
      event.target.draggable = true;
    },
    { capture: true },
  );
}
