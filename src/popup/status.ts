import type { Menu, Source } from "../core/types";

export function timeAgo(then: number, now: number): string {
  const minutes = Math.max(0, Math.round((now - then) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}

export function countMeals(menu: Menu): number {
  let n = Object.keys(menu.fallback ?? {}).length;
  for (const meals of Object.values(menu.days)) n += Object.keys(meals ?? {}).length;
  return n;
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export function describeStatus(source: Source | null, menu: Menu | null, now: number): { title: string; detail: string } {
  if (!source) {
    return { title: "No menu page yet", detail: "Open your school's menu page, then press the orange button." };
  }
  if (!menu) {
    return { title: hostOf(source.url), detail: "Waiting for the first read." };
  }
  return {
    title: hostOf(source.url),
    detail: `${countMeals(menu)} meals · updated ${timeAgo(menu.fetchedAt, now)}`,
  };
}