import { getSettings, setSettings } from "../core/storage";
import { DEFAULT_SETTINGS, MEAL_KEYS, type MealKey, type Settings } from "../core/types";
import { parseForm } from "./validate";

function byId<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`missing #${id}`);
  return found as T;
}

const form = byId<HTMLFormElement>("form");
const lead = byId<HTMLInputElement>("lead");
const evening = byId<HTMLInputElement>("evening");
const reset = byId<HTMLButtonElement>("reset");
const message = byId("message");
const mealInputs = Object.fromEntries(MEAL_KEYS.map((key) => [key, byId<HTMLInputElement>(key)])) as Record<MealKey, HTMLInputElement>;

function say(text: string, isError = false): void {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

function fill(settings: Settings): void {
  for (const key of MEAL_KEYS) mealInputs[key].value = settings.mealTimes[key];
  lead.value = String(settings.leadMinutes);
  evening.value = settings.breakfastEveningTime;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const mealTimes = Object.fromEntries(MEAL_KEYS.map((key) => [key, mealInputs[key].value])) as Record<MealKey, string>;
  const result = parseForm(
    { mealTimes, leadMinutes: lead.value, breakfastEveningTime: evening.value },
    await getSettings(),
  );
  if (!result.ok) {
    say(result.error, true);
    return;
  }
  await setSettings(result.settings);
  say("Saved. Your reminders have been updated.");
});

reset.addEventListener("click", () => {
  fill(DEFAULT_SETTINGS);
  say("Defaults filled in. Press Save to keep them.");
});

void getSettings().then(fill);