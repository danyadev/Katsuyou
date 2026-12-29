import {
  words,
  groups,
  forms,
  grade,
  record,
  next,
  start,
  pool,
  fresh,
} from "./src/core.ts";
import assert from "node:assert/strict";
const cards = pool(
  groups.map((_, i) => i),
  forms.map((_, i) => i),
  true,
);
for (const c of cards) {
  const w = words[c.i];
  for (const x of [w.jp[c.t], w.kana[c.t]])
    assert.equal(grade(c, x), "correct", x);
}
const first = cards.find(
  (c) => words[c.i].w === "読む" && c.t === 7 && c.f === 0,
);
assert.equal(grade(first, "yonde"), "correct");
assert.equal(grade(first, "よんて"), "wrong");
assert.equal(grade(first, "よんで。"), "fix");
const m = fresh();
start(m);
record(m, first, false);
let h = [first.id];
for (let i = 1; i < 30; i++) {
  const c = next(m, cards, h, false);
  if (i < 3) assert.notEqual(c.id, first.id);
  if (i === 3) assert.equal(c.id, first.id);
  assert.notEqual(c.id, h.at(-1));
  record(m, c, true);
  h.push(c.id);
}
assert.ok(h.filter((id) => id === first.id).length >= 4);
start(m);
assert.equal(next(m, cards, [], false).id, first.id);
console.log(cards.length, "cards passed");
const find = (w, t) =>
  cards.find((c) => words[c.i].w === w && c.f === 0 && c.t === t);
const eat = find("食べる", 5);
assert.equal(grade(eat, "なべました"), "wrong");
assert.equal(grade(eat, "なべました", true), "retry");
assert.equal(grade(eat, "なべました", true, true), "wrong");
assert.equal(grade(eat, "たべましした"), "retry");
assert.equal(grade(eat, "たべましだ"), "wrong");
assert.equal(grade(eat, "たべました"), "correct");
assert.equal(grade(find("起きる", 2), "起さない"), "retry");
assert.equal(grade(find("買う", 3), "かつた", true), "wrong");
assert.equal(grade(find("書く", 7), "きいて", true), "wrong");
assert.equal(grade(first, "よんて", true), "wrong");
