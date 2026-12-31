const VIEWER_IMAGE = "img.cursor-zoom-in, img.cursor-zoom-out";

const VIEWER_PATH = /\/(photo|video)\/\d+$/;
const GESTURE_GAP_MS = 150;

let lastTiltAt = -Infinity;

window.addEventListener(
  "wheel",
  (event) => {
    if (!VIEWER_PATH.test(location.pathname) || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const is_new_gesture = event.timeStamp - lastTiltAt > GESTURE_GAP_MS;
    lastTiltAt = event.timeStamp;
    if (!is_new_gesture) return;
    const key = event.deltaX < 0 ? "ArrowLeft" : "ArrowRight";
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  },
  { capture: true, passive: false },
);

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
