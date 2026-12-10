import { describe, expect, it } from "vitest";
import type { Menu } from "../core/types";
import { countMeals, describeStatus, timeAgo } from "./status";

const NOW = 1_800_000_000_000;
const MIN = 60_000;

const menu: Menu = {
  days: { 1: { lunch: "Rice", dinner: "Roti" }, 2: { lunch: "Pasta" } },
  fallback: { breakfast: "Toast" },
  fetchedAt: NOW - 5 * MIN,
};

describe("timeAgo", () => {
  it("counts up through minutes, hours and days", () => {
    expect(timeAgo(NOW - 20_000, NOW)).toBe("just now");
    expect(timeAgo(NOW - 5 * MIN, NOW)).toBe("5 min ago");
    expect(timeAgo(NOW - 3 * 60 * MIN, NOW)).toBe("3 h ago");
    expect(timeAgo(NOW - 50 * 60 * MIN, NOW)).toBe("2 d ago");
  });

  it("never goes negative when the clock is off", () => {
    expect(timeAgo(NOW + 10 * MIN, NOW)).toBe("just now");
  });
});

describe("countMeals", () => {
  it("adds up every day plus the fallback", () => {
    expect(countMeals(menu)).toBe(4);
  });
});

describe("describeStatus", () => {
  it("asks for a page when none is chosen", () => {
    expect(describeStatus(null, null, NOW).title).toBe("No menu page yet");
  });

  it("waits when a page is chosen but not read", () => {
    const s = describeStatus({ url: "https://school.example.com/menu", selector: null }, null, NOW);
    expect(s).toEqual({ title: "school.example.com", detail: "Waiting for the first read." });
  });

  it("summarises a loaded menu", () => {
    const s = describeStatus({ url: "https://school.example.com/menu", selector: null }, menu, NOW);
    expect(s).toEqual({ title: "school.example.com", detail: "4 meals · updated 5 min ago" });
  });

  it("copes with a broken url", () => {
    expect(describeStatus({ url: "not a url", selector: null }, null, NOW).title).toBe("not a url");
  });
});