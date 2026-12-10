import { format12, nextMeal } from "../core/schedule";
import { MEAL_KEYS, MEAL_LABEL, type Menu, type Settings } from "../core/types";

export const CARD_CSS = `
.card {
  box-sizing: border-box;
  width: 240px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #1f2937;
  color: #f9fafb;
  font: 13px/1.4 system-ui, sans-serif;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
  cursor: pointer;
}
.top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.when { font-weight: 700; color: #fb923c; }
.close { all: unset; cursor: pointer; padding: 0 4px; color: #9ca3af; font-size: 16px; line-height: 1; }
.close:hover { color: #fff; }
.food { margin-top: 4px; }
.list { margin: 8px 0 0; padding: 8px 0 0; border-top: 1px solid #374151; list-style: none; }
.list li { margin-bottom: 4px; }
.list .now { color: #fb923c; }
.label { font-weight: 600; }
`;

export interface CardHandlers {
  onToggle: () => void;
  onClose: () => void;
}

export function renderCard(
  container: HTMLElement,
  menu: Menu | null,
  settings: Settings,
  now: Date,
  expanded: boolean,
  handlers: CardHandlers,
): boolean {
  const next = nextMeal(menu, settings, now);
  if (!next) {
    container.replaceChildren();
    return false;
  }

  const doc = container.ownerDocument;
  const card = doc.createElement("div");
  card.className = "card";
  card.addEventListener("click", handlers.onToggle);

  const top = doc.createElement("div");
  top.className = "top";
  const when = doc.createElement("span");
  when.className = "when";
  when.textContent = `${next.dayLabel} · ${MEAL_LABEL[next.meal]} · ${format12(next.time)}`;
  const close = doc.createElement("button");
  close.className = "close";
  close.textContent = "×";
  close.title = "Hide until this page reloads";
  close.addEventListener("click", (event) => {
    event.stopPropagation();
    handlers.onClose();
  });
  top.append(when, close);

  const food = doc.createElement("div");
  food.className = "food";
  food.textContent = next.food;

  card.append(top, food);

  if (expanded) {
    const list = doc.createElement("ul");
    list.className = "list";
    for (const meal of MEAL_KEYS) {
      const text = next.all[meal];
      if (!text) continue;
      const item = doc.createElement("li");
      if (meal === next.meal) item.className = "now";
      const label = doc.createElement("span");
      label.className = "label";
      label.textContent = `${MEAL_LABEL[meal]} ${format12(settings.mealTimes[meal])}: `;
      item.append(label, doc.createTextNode(text));
      list.append(item);
    }
    card.append(list);
  }

  container.replaceChildren(card);
  return true;
}