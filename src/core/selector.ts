function quote(value: string): string {
  return value.replace(/["\\]/g, "\\$&");
}

function hasSameTagSibling(el: Element): boolean {
  const parent = el.parentElement;
  if (!parent) return false;
  for (const sibling of parent.children) {
    if (sibling !== el && sibling.tagName === el.tagName) return true;
  }
  return false;
}

function position(el: Element): number {
  let n = 1;
  for (let sibling = el.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
    if (sibling.tagName === el.tagName) n++;
  }
  return n;
}

export function selectorFor(el: Element): string {
  const doc = el.ownerDocument;
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node !== doc.documentElement) {
    if (node.id) {
      const byId = `[id="${quote(node.id)}"]`;
      if (doc.querySelectorAll(byId).length === 1) {
        parts.unshift(byId);
        break;
      }
    }
    const tag = node.tagName.toLowerCase();
    parts.unshift(hasSameTagSibling(node) ? `${tag}:nth-of-type(${position(node)})` : tag);
    if (tag === "body") break;
    node = node.parentElement;
  }
  return parts.length > 0 ? parts.join(" > ") : "html";
}