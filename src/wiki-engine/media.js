import {el, t, lang, button, link, issue, publicURL, read, localized} from "../site.js";

import "../../assets/figure-size.js";

const sizedFrames = new WeakMap();
function fitFrame(frame, height) {
  if (Number.isFinite(height) && height > 0) {
    frame.style.height = Math.min(8192, Math.ceil(height)) + "px";
  }
}
window.addEventListener("message", event => {
  if (event.data?.type !== DataflowFigureSize.messageType) return;
  const frame = sizedFrames.get(event.source) || Array.from(document.querySelectorAll("figure.media iframe"))
    .find(item => item.contentWindow === event.source);
  if (frame) fitFrame(frame, event.data.height);
});

const assets = new URL("../../assets/", import.meta.url);
export function assetURL(ref) {
  if (!ref.startsWith("@asset/")) return null;
  // Reject encoded separators and repeated encoding as well as traversal segments.
  const path = ref.slice(7).split(/[?#]/,1)[0];
  if (!path || /[%](?:2f|5c|25)|[\\]/i.test(path) || decodeURIComponent(path).split("/").some(p => !p || p === "." || p === ".."))
    throw new Error(ref);
  const url = new URL(ref.slice(7), assets);
  if (!url.href.startsWith(assets.href)) throw new Error(ref);
  return url;
}
function relativeAsset(path, base) {
  const url = publicURL(path, base);
  if (!url || !url.href.startsWith(assets.href)) throw new Error(String(path));
  return url;
}
const stepPrefix = id => "#" + id + "--";
const currentStep = id => location.hash.startsWith(stepPrefix(id)) ? location.hash.slice(stepPrefix(id).length) : "";
function staticImage(url, alt) {
  const img = el("img"); img.alt = alt; img.src = url; return img;
}
async function graphFigure(frame, url, id) {
  const manifest = await (await read(url)).json();
  const steps = manifest.steps || [];
  const stage = el("div"), controls = el("div", null, "stepLinks");
  const description = el("p");
  frame.append(stage, controls, description);
  if (manifest.fallback) stage.append(staticImage(relativeAsset(localized(manifest.fallback),url), frame.querySelector("figcaption").textContent));
  for (const step of steps) controls.append(link(localized(step.label), stepPrefix(id) + step.id));
  let renderer;
  function paint() {
    const target = currentStep(id);
    const step = steps.find(s => s.id === target) || steps[0];
    const missing = target && !steps.some(s => s.id === target);
    description.textContent = missing ? t("原步骤已移除。","This step is no longer available.") : localized(step?.description || step?.label) || "";
    for (const a of controls.children) a.setAttribute("aria-current",String(a.hash === stepPrefix(id)+step?.id));
    if (renderer) {
      stage.replaceChildren();
      renderer(stage, manifest, false, step?.active);
    }
    if (target) frame.scrollIntoView({block:"nearest"});
  }
  paint();
  renderer = (await import("../components/flow-canvas/index.js")).flowCanvas;
  paint();
  return paint;
}
// A native fragment link updates :target and keyboard focus inside the figure.
// Browsers may also align that target in the outer page, even in a full-height frame.
function keepArticlePosition(event) {
  const link = event.target.closest('a[href^="#"]');
  if (!link?.hash || event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const {scrollX, scrollY} = window;
  requestAnimationFrame(() => {
    if (link.isConnected && link.ownerDocument.location.hash === link.hash) {
      window.scrollTo({left:scrollX, top:scrollY, behavior:"instant"});
    }
  });
}

async function htmlFigure(frame, url, id, alt) {
  const doc = new DOMParser().parseFromString(await (await read(url)).text(),"text/html");
  const iframe = el("iframe");
  const scripted = !!doc.querySelector("script");
  iframe.setAttribute("sandbox",scripted ? "allow-scripts" : "allow-same-origin");
  iframe.title = alt;
  const height = doc.querySelector('meta[name="dataflow-figure-height"]')?.content.trim();
  const narrowHeight = doc.querySelector('meta[name="dataflow-figure-height-narrow"]')?.content.trim();
  if (height && /^\d{1,4}$/.test(height)) frame.style.setProperty("--figure-height", Math.min(1000, Math.max(240, Number(height))) + "px");
  if (narrowHeight && /^\d{1,4}$/.test(narrowHeight)) {
    frame.classList.add("responsiveFigure");
    frame.style.setProperty("--narrow-figure-height", Math.min(1000, Math.max(240, Number(narrowHeight))) + "px");
  }
  const ids = new Set([...doc.querySelectorAll("[id]")].map(el => el.id));
  const status = el("p");
  function restore() {
    const target = currentStep(id);
    status.textContent = target && !ids.has(target) ? t("原步骤已移除。","This step is no longer available.") : "";
    const href = new URL(url);
    if (target && ids.has(target)) href.hash = target;
    // A link inside the figure can move its document while iframe.src still
    // names the original state. An explicit article deep link must win.
    if (target || iframe.src !== href.href) iframe.src = href.href;
    if (target) frame.scrollIntoView({block:"nearest"});
  }
  if (!scripted) iframe.addEventListener("load", () => {
    const inner = iframe.contentWindow;
    if (!inner || !iframe.contentDocument) return;
    DataflowFigureSize.observe(iframe.contentDocument, height => fitFrame(iframe, height));
    iframe.contentDocument.addEventListener("click", keepArticlePosition);
    inner.addEventListener("hashchange", () => {
      if (ids.has(inner.location.hash.slice(1))) history.replaceState(history.state,"",stepPrefix(id)+inner.location.hash.slice(1));
    });
  });
  frame.append(iframe, status);
  if (scripted) iframe.addEventListener("load", () => sizedFrames.set(iframe.contentWindow, iframe));
  restore();
  return restore;
}
async function mediaFrame(ref, alt, base, id) {
  const local = assetURL(ref);
  const url = local || publicURL(ref, base);
  if (!url || !local && !/^https?:\/\//i.test(ref)) throw new Error(ref);
  const frame = el("figure",null,"media"); frame.id = id;
  const caption = el("figcaption",alt);
  const source = link(t("打开源文件","Open source file"), url);
  source.className = "sourceFile";
  frame.append(caption);
  const ext = url.pathname.split(".").pop().toLowerCase();
  function failed() { frame.append(issue(t("素材加载失败","Media unavailable") + " · " + ref)); }
  let restore;
  try {
    if (local && ext === "json") restore = await graphFigure(frame,url,id);
    else if (local && ext === "html") restore = await htmlFigure(frame,url,id,alt);
    else if (local && url.pathname.endsWith("/execution-order/compare.js")) {
      const {comparison} = await import("../../assets/execution-order/compare.js");
      comparison(frame,id + "-demo");
    } else if (["mp4","webm","ogv","mp3","wav","m4a"].includes(ext)) {
      const media = el(["mp3","wav","m4a"].includes(ext) ? "audio" : "video");
      media.controls = true; media.preload = "metadata"; media.src = url;
      media.addEventListener("error",failed,{once:true});
      // Optional caption parameters are @asset paths, one per language.
      for (const code of ["zh","en"]) {
        const trackURL = url.searchParams.get("cc_"+code);
        if (!trackURL) continue;
        const track = el("track"); track.kind = "subtitles"; track.srclang = code; track.label = code === "en" ? "English" : "中文";
        track.default = lang === code; track.src = assetURL(trackURL) || publicURL(trackURL,url); media.append(track);
      }
      frame.append(media);
    } else if (["avif","gif","png","jpeg","jpg","webp","svg","bmp"].includes(ext) || !local) {
      const img = staticImage(url,alt);
      img.addEventListener("error",failed,{once:true});
      if (ext === "gif" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const canvas = el("canvas"); canvas.setAttribute("aria-label",alt); canvas.setAttribute("role","img");
        img.addEventListener("load",() => { canvas.width = img.naturalWidth; canvas.height = img.naturalHeight; canvas.getContext("2d").drawImage(img,0,0); }, {once:true});
        const toggle = button(t("播放 GIF","Play GIF"), () => {
          const playing = img.isConnected;
          if (playing) img.replaceWith(canvas); else canvas.replaceWith(img);
          toggle.textContent = playing ? t("播放 GIF","Play GIF") : t("暂停","Pause");
        });
        frame.append(canvas,toggle);
      } else if (local && ext === "svg" && !url.hash) {
        // SVG image documents do not always inherit the reader's motion preference.
        const still = new URL(url);
        still.searchParams.set("motion","still");
        still.hash = "still";
        const picture = el("picture"), source = el("source");
        source.media = "(prefers-reduced-motion: reduce)";
        source.srcset = still.href;
        picture.append(source,img);
        frame.append(picture);
      } else frame.append(img);
    }
  } catch (err) { frame.append(issue(t("素材无法显示","Media unavailable"), err)); }
  frame.append(source);
  return {frame, restore};
}
export async function enhanceMedia(root, base, prefix = "") {
  const counts = new Map();
  const handlers = [];
  const tasks = [...root.querySelectorAll("img,a")].map(async node => {
    if (!root.contains(node)) return;
    const ref = (node.tagName === "IMG" ? node.dataset.source : node.getAttribute("href")) || "";
    if (node.tagName === "A" && (!ref.startsWith("@asset/") && !/\.(mp4|webm|gif|ogv|mp3|wav)([?#]|$)/i.test(ref) || node.querySelector("img"))) return;
    const alt = node.alt || node.textContent || ref;
    const stem = ref.split(/[?#]/)[0].replace(/\.(zh|en)\./,".").replace(/[^a-z\d_-]+/gi,"-");
    const count = 1 + (counts.get(stem)||0); counts.set(stem,count);
    const explicit = publicURL(ref,base)?.searchParams.get("instance") || "";
    const id = prefix + (/^[a-z][a-z0-9_-]*$/i.test(explicit) ? explicit : "fig-" + stem + (count > 1 ? "-"+count : ""));
    try {
      const {frame,restore} = await mediaFrame(ref,alt,base,id);
      const enclosingLink = node.parentElement?.closest("a");
      if (enclosingLink && root.contains(enclosingLink) && enclosingLink.children.length === 1) {
        frame.querySelector("figcaption").replaceChildren(link(alt, enclosingLink.href));
        enclosingLink.replaceWith(frame);
      } else node.replaceWith(frame);
      if (restore) handlers.push(() => { if (currentStep(id)) restore(); });
      if (currentStep(id)) frame.scrollIntoView({block:"nearest"});
    } catch (err) { node.replaceWith(issue(t("无效素材引用","Invalid media reference"),err)); }
  });
  await Promise.all(tasks);
  if (!prefix && handlers.length) addEventListener("hashchange", () => handlers.forEach(f => f()));
}
