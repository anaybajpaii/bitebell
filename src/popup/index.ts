import type { ScanResult, ToBackground } from "../core/messages";
import { getMenu, getSettings, getSource, setSettings } from "../core/storage";
import { describeStatus } from "./status";

function byId<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`missing #${id}`);
  return found as T;
}

const title = byId("title");
const detail = byId("detail");
const message = byId("message");
const pick = byId<HTMLButtonElement>("pick");
const refresh = byId<HTMLButtonElement>("refresh");
const settingsButton = byId<HTMLButtonElement>("settings");
const card = byId<HTMLInputElement>("card");
const notify = byId<HTMLInputElement>("notify");

function say(text: string): void {
  message.textContent = text;
}

async function showStatus(): Promise<void> {
  const [source, menu] = await Promise.all([getSource(), getMenu()]);
  const status = describeStatus(source, menu, Date.now());
  title.textContent = status.title;
  detail.textContent = status.detail;
  refresh.disabled = source === null;
}

async function showSettings(): Promise<void> {
  const settings = await getSettings();
  card.checked = settings.cardOn;
  notify.checked = settings.notificationsOn;
}

async function saveSettings(): Promise<void> {
  const settings = await getSettings();
  await setSettings({ ...settings, cardOn: card.checked, notificationsOn: notify.checked });
}

pick.addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id === undefined) {
    say("No tab to pick from.");
    return;
  }
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["picker.js"] });
    window.close();
  } catch {
    say("BiteBell can't run on this page. Open your school's menu page first.");
  }
});

refresh.addEventListener("click", async () => {
  say("Refreshing...");
  refresh.disabled = true;
  const message: ToBackground = { type: "refresh" };
  let result: ScanResult | undefined;
  try {
    result = await chrome.runtime.sendMessage<ToBackground, ScanResult>(message);
  } catch {
    result = undefined;
  }
  say(result?.ok ? `Updated: found ${result.meals} meals.` : (result?.error ?? "Could not reach BiteBell."));
  await showStatus();
});

settingsButton.addEventListener("click", () => {
  void chrome.runtime.openOptionsPage();
  window.close();
});

card.addEventListener("change", () => void saveSettings());
notify.addEventListener("change", () => void saveSettings());

void showStatus();
void showSettings();