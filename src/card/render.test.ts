// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_SETTINGS, type Menu } from "../core/types";
import { renderCard } from "./render";

const menu: Menu = {
  days: { 1: { lunch: "Rice, Dal", dinner: "Fried Rice" } },
  fetchedAt: 0,
};

const monday11am = new Date(2026, 11, 7, 11, 0);
const mondayLate = new Date(2026, 11, 7, 23, 0);

function setup() {
  const container = document.createElement("div");
  const onToggle = vi.fn();
  const onClose = vi.fn();
  return { container, handlers: { onToggle, onClose }, onToggle, onClose };
}

describe("renderCard", () => {
  it("shows the next meal, its time and its food", () => {
    const { container, handlers } = setup();
    expect(renderCard(container, menu, DEFAULT_SETTINGS, monday11am, false, handlers)).toBe(true);
    expect(container.querySelector(".when")?.textContent).toBe("Today · Lunch · 1:00 PM");
    expect(container.querySelector(".food")?.textContent).toBe("Rice, Dal");
    expect(container.querySelector(".list")).toBeNull();
  });

  it("lists the whole day when expanded", () => {
    const { container, handlers } = setup();
    renderCard(container, menu, DEFAULT_SETTINGS, monday11am, true, handlers);
    const items = [...container.querySelectorAll(".list li")].map((li) => li.textContent);
    expect(items).toEqual(["Lunch 1:00 PM: Rice, Dal", "Dinner 8:00 PM: Fried Rice"]);
    expect(container.querySelector(".list li.now")?.textContent).toContain("Lunch");
  });

  it("hides itself with no menu or nothing upcoming", () => {
    const { container, handlers } = setup();
    expect(renderCard(container, null, DEFAULT_SETTINGS, monday11am, false, handlers)).toBe(false);
    expect(renderCard(container, menu, DEFAULT_SETTINGS, mondayLate, false, handlers)).toBe(false);
    expect(container.children.length).toBe(0);
  });

  it("treats menu text as text, not html", () => {
    const { container, handlers } = setup();
    const sneaky: Menu = { days: { 1: { lunch: "<img src=x onerror=alert(1)>" } }, fetchedAt: 0 };
    renderCard(container, sneaky, DEFAULT_SETTINGS, monday11am, false, handlers);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector(".food")?.textContent).toBe("<img src=x onerror=alert(1)>");
  });

  it("calls the right handler for a card click and a close click", () => {
    const { container, handlers, onToggle, onClose } = setup();
    renderCard(container, menu, DEFAULT_SETTINGS, monday11am, false, handlers);
    container.querySelector<HTMLElement>(".close")!.click();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onToggle).not.toHaveBeenCalled();
    container.querySelector<HTMLElement>(".card")!.click();
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});