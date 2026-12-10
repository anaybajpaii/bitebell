import { getMenu, getSettings } from "../core/storage";
import { CARD_CSS, renderCard } from "./render";

async function start(): Promise<void> {
  const host = document.createElement("div");
  host.id = "bitebell-card";
  host.style.cssText = "all:initial;position:fixed;right:16px;bottom:16px;z-index:2147483647;";
  const shadow = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = CARD_CSS;
  const body = document.createElement("div");
  shadow.append(style, body);

  let expanded = false;
  let closed = false;
  let timer = 0;

  async function draw(): Promise<void> {
    try {
      if (closed) {
        host.remove();
        return;
      }
      const [menu, settings] = await Promise.all([getMenu(), getSettings()]);
      if (!settings.cardOn) {
        host.remove();
        return;
      }
      const visible = renderCard(body, menu, settings, new Date(), expanded, {
        onToggle: () => {
          expanded = !expanded;
          void draw();
        },
        onClose: () => {
          closed = true;
          void draw();
        },
      });
      if (!visible) host.remove();
      else if (!host.isConnected) document.documentElement.append(host);
    } catch {
      window.clearInterval(timer);
      host.remove();
    }
  }

  chrome.storage.onChanged.addListener((_changes, area) => {
    if (area === "local") void draw();
  });
  timer = window.setInterval(() => void draw(), 60_000);
  await draw();
}

if (window.top === window) void start();