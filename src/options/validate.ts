import { MEAL_KEYS, MEAL_LABEL, type MealKey, type Settings } from "../core/types";

export interface FormValues {
  mealTimes: Record<MealKey, string>;
  leadMinutes: string;
  breakfastEveningTime: string;
}

export type FormResult = { ok: true; settings: Settings } | { ok: false; error: string };

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isTime(value: string): boolean {
  return TIME.test(value);
}

export function parseForm(values: FormValues, current: Settings): FormResult {
  for (const meal of MEAL_KEYS) {
    if (!isTime(values.mealTimes[meal])) return { ok: false, error: `${MEAL_LABEL[meal]} needs a time.` };
  }
  if (!isTime(values.breakfastEveningTime)) {
    return { ok: false, error: "The night-before reminder needs a time." };
  }
  const text = values.leadMinutes.trim();
  const lead = Number(text);
  if (text === "" || !Number.isInteger(lead) || lead < 0 || lead > 360) {
    return { ok: false, error: "Minutes before a meal must be a whole number from 0 to 360." };
  }
  return {
    ok: true,
    settings: {
      ...current,
      mealTimes: { ...values.mealTimes },
      leadMinutes: lead,
      breakfastEveningTime: values.breakfastEveningTime,
    },
  };
}