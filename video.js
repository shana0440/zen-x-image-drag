const MP4_URL = /https:\/\/video\.twimg\.com\/(?:amplify_video|ext_tw_video)\/(\d+)\/[\w\-./]+?\.mp4/g;
const POSTER_MEDIA_ID = /_video_thumb\/(\d+)\//;

const bestMp4ByMediaId = new Map();

const countPixels = (url) => {
  const [, width = 0, height = 0] = url.match(/\/(\d+)x(\d+)\//) ?? [];
  return width * height;
};

function collect(body) {
  for (const [url, mediaId] of body.matchAll(MP4_URL)) {
    const best = bestMp4ByMediaId.get(mediaId);
    if (!best || countPixels(url) > countPixels(best)) bestMp4ByMediaId.set(mediaId, url);
  }
}

const originalFetch = window.fetch;
window.fetch = async function (...args) {
  const response = await originalFetch.apply(this, args);
  if (response.url.includes("/graphql/")) response.clone().text().then(collect, () => {});
  return response;
};

const originalSend = XMLHttpRequest.prototype.send;
XMLHttpRequest.prototype.send = function (...args) {
  this.addEventListener("load", () => {
    if (!this.responseURL.includes("/graphql/")) return;
    if (this.responseType === "json") collect(JSON.stringify(this.response));
    else if (this.responseType === "" || this.responseType === "text") collect(this.responseText);
  });
  return originalSend.apply(this, args);
};

function findMp4(video) {
  const mediaId = video.poster.match(POSTER_MEDIA_ID)?.[1];
  const isMp4Source = new URL(video.currentSrc || location.href).pathname.endsWith(".mp4");
  return bestMp4ByMediaId.get(mediaId) ?? (isMp4Source ? video.currentSrc : null);
}

function isCovering(element, video) {
  const outer = element.getBoundingClientRect();
  const inner = video.getBoundingClientRect();
  return outer.width >= inner.width - 1 && outer.height >= inner.height - 1;
}

window.addEventListener(
  "mouseover",
  ({ target, clientX, clientY }) => {
    if (!(target instanceof HTMLElement)) return;
    const video = document.elementsFromPoint(clientX, clientY).find((element) => element.tagName === "VIDEO");
    const mp4 = video && isCovering(target, video) && findMp4(video);
    if (!mp4) return;
    target.draggable = true;
    target.setAttribute("eagle-src", mp4);
    target.setAttribute("eagle-type", "video");
    const post = video.closest("article")?.querySelector('a[href*="/status/"]');
    if (post) target.setAttribute("eagle-link", post.href);
  },
  { capture: true },
);

for (const type of ["pointerdown", "mousedown"]) {
  window.addEventListener(
    type,
    (event) => {
      if (event.target instanceof Element && event.target.hasAttribute("eagle-src")) event.stopImmediatePropagation();
    },
    { capture: true },
  );
}
