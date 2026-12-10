import type { ScanResult, ToBackground } from "../core/messages";
import { selectorFor } from "../core/selector";

const FLAG = "__bitebellPicker";
const host = window as unknown as Record<string, unknown>;

function start(): void {
  if (host[FLAG]) return;
  host[FLAG] = true;

  const outline = document.createElement("div");
  outline.style.cssText =
    "position:fixed;z-index:2147483646;pointer-events:none;display:none;box-sizing:border-box;border:2px solid #f97316;background:rgba(249,115,22,0.15);border-radius:4px;";

  const banner = document.createElement("div");
  banner.style.cssText =
    "position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483647;pointer-events:none;padding:8px 14px;border-radius:8px;background:#1f2937;color:#fff;font:600 13px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,0.3);";
  banner.textContent = "BiteBell: click the menu, Esc to cancel";

  document.documentElement.append(outline, banner);

  let hovered: Element | null = null;
  let busy = false;

  function show(el: Element | null): void {
    hovered = el;
    if (!el) {
      outline.style.display = "none";
      return;
    }
    const box = el.getBoundingClientRect();
    outline.style.display = "block";
    outline.style.left = `${box.left}px`;
    outline.style.top = `${box.top}px`;
    outline.style.width = `${box.width}px`;
    outline.style.height = `${box.height}px`;
  }

  function stop(): void {
    document.removeEventListener("mouseover", onOver, true);
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("keydown", onKey, true);
    window.removeEventListener("scroll", onScroll, true);
    outline.remove();
    banner.remove();
    delete host[FLAG];
  }

  function onOver(event: MouseEvent): void {
    if (busy) return;
    const el = event.target instanceof Element ? event.target : null;
    if (!el || el === document.documentElement || el === document.body) {
      show(null);
      return;
    }
    show(el.closest("table") ?? el);
  }

  function onScroll(): void {
    if (hovered) show(hovered);
  }

  function onKey(event: KeyboardEvent): void {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    stop();
  }

  async function onClick(event: MouseEvent): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    if (busy || !hovered) return;
    busy = true;
    banner.textContent = "Reading the menu...";

    const selector = selectorFor(hovered);
    outline.remove();
    banner.remove();
    const html = document.documentElement.outerHTML;
    document.documentElement.append(outline, banner);

    const message: ToBackground = { type: "setSource", url: location.href, html, selector };
    let result: ScanResult | undefined;
    try {
      result = await chrome.runtime.sendMessage<ToBackground, ScanResult>(message);
    } catch {
      result = undefined;
    }

    if (result?.ok) {
      banner.textContent = `Got it: found ${result.meals} meals`;
      setTimeout(stop, 1800);
      return;
    }
    banner.textContent = `${result?.error ?? "Could not reach BiteBell"}. Try another spot or press Esc`;
    busy = false;
  }

  document.addEventListener("mouseover", onOver, true);
  document.addEventListener("click", (event) => void onClick(event), true);
  document.addEventListener("keydown", onKey, true);
  window.addEventListener("scroll", onScroll, true);
}

start();