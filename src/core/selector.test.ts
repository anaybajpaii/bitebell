// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { readMenu } from "./parse";
import { selectorFor } from "./selector";

function doc(html: string): Document {
  return new DOMParser().parseFromString(`<!doctype html><html><body>${html}</body></html>`, "text/html");
}

describe("selectorFor", () => {
  it("uses the id when it is unique", () => {
    const d = doc(`<div><table id="menu"><tr><td>x</td></tr></table></div>`);
    expect(selectorFor(d.querySelector("table")!)).toBe('[id="menu"]');
  });

  it("numbers siblings that share a tag", () => {
    const d = doc(`<div><p>a</p><p>b</p><span>c</span></div>`);
    expect(selectorFor(d.querySelectorAll("p")[1]!)).toBe("body > div > p:nth-of-type(2)");
    expect(selectorFor(d.querySelector("span")!)).toBe("body > div > span");
  });

  it("skips an id that appears more than once", () => {
    const d = doc(`<div id="a"><p>1</p></div><div id="a"><p>2</p></div>`);
    expect(selectorFor(d.querySelectorAll("p")[1]!)).toBe("body > div:nth-of-type(2) > p");
  });

  it("escapes quotes inside an id", () => {
    const d = doc(`<section id='say "hi"'><p>x</p></section>`);
    const el = d.querySelector("section")!;
    expect(d.querySelector(selectorFor(el))).toBe(el);
  });

  it("always points back at the same element", () => {
    const d = doc(`
      <header id="top"><nav><a>1</a><a>2</a></nav></header>
      <main>
        <div id="dup"><ul><li>a</li><li>b</li></ul></div>
        <div id="dup"><ul><li>c</li><li>d</li></ul></div>
        <table id="menu"><tbody><tr><td>x</td><td>y</td></tr><tr><td>z</td><td>w</td></tr></tbody></table>
      </main>`);
    for (const el of d.body.querySelectorAll("*")) {
      expect(d.querySelector(selectorFor(el))).toBe(el);
    }
  });

  it("lets readMenu find the chosen table", () => {
    const d = doc(`
      <table><tr><th>News</th><th>Date</th></tr><tr><td>Sports day</td><td>Friday</td></tr></table>
      <div><table>
        <tr><th>Meal</th><th>Monday</th><th>Tuesday</th></tr>
        <tr><td>Breakfast</td><td>Idli</td><td>Poha</td></tr>
        <tr><td>Lunch</td><td>Rice</td><td>Roti</td></tr>
      </table></div>`);
    const table = d.querySelectorAll("table")[1]!;
    const parsed = readMenu(d, selectorFor(table));
    expect(parsed?.days[1]?.breakfast).toBe("Idli");
    expect(parsed?.days[2]?.lunch).toBe("Roti");
  });
});