import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "../core/types";
import { isTime, parseForm, type FormValues } from "./validate";

const good: FormValues = {
  mealTimes: { breakfast: "07:30", lunch: "12:45", snacks: "16:00", dinner: "19:30" },
  leadMinutes: "60",
  breakfastEveningTime: "21:30",
};

describe("isTime", () => {
  it("accepts 24 hour times and rejects the rest", () => {
    expect(isTime("00:00")).toBe(true);
    expect(isTime("23:59")).toBe(true);
    expect(isTime("24:00")).toBe(false);
    expect(isTime("7:30")).toBe(false);
    expect(isTime("12:60")).toBe(false);
    expect(isTime("")).toBe(false);
  });
});

describe("parseForm", () => {
  it("turns good values into settings and keeps the toggles", () => {
    const current = { ...DEFAULT_SETTINGS, cardOn: false, notificationsOn: false };
    const result = parseForm(good, current);
    expect(result).toEqual({
      ok: true,
      settings: {
        mealTimes: good.mealTimes,
        leadMinutes: 60,
        breakfastEveningTime: "21:30",
        cardOn: false,
        notificationsOn: false,
      },
    });
  });

  it("names the meal with a missing time", () => {
    const result = parseForm({ ...good, mealTimes: { ...good.mealTimes, snacks: "" } }, DEFAULT_SETTINGS);
    expect(result).toEqual({ ok: false, error: "Snacks needs a time." });
  });

  it("rejects a bad night-before time", () => {
    const result = parseForm({ ...good, breakfastEveningTime: "" }, DEFAULT_SETTINGS);
    expect(result.ok).toBe(false);
  });

  it("rejects lead times that are blank, fractional, negative or too long", () => {
    for (const leadMinutes of ["", "  ", "1.5", "-5", "361", "abc"]) {
      expect(parseForm({ ...good, leadMinutes }, DEFAULT_SETTINGS).ok).toBe(false);
    }
  });

  it("allows 0 and 360", () => {
    expect(parseForm({ ...good, leadMinutes: "0" }, DEFAULT_SETTINGS).ok).toBe(true);
    expect(parseForm({ ...good, leadMinutes: "360" }, DEFAULT_SETTINGS).ok).toBe(true);
  });

  it("does not change the settings it was given", () => {
    const current = structuredClone(DEFAULT_SETTINGS);
    parseForm(good, current);
    expect(current).toEqual(DEFAULT_SETTINGS);
  });
});