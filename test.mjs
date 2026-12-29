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
assert.equal(grade(eat, "なべました"), "retry");
assert.equal(grade(eat, "なべました", true), "retry");
assert.equal(grade(eat, "なべました", true, true), "wrong");
assert.equal(grade(eat, "たべましした"), "wrong");
assert.equal(grade(eat, "たべましだ"), "wrong");
assert.equal(grade(eat, "たべました"), "correct");
assert.equal(grade(find("起きる", 2), "起さない"), "retry");
assert.equal(grade(find("買う", 3), "かつた", true), "wrong");
assert.equal(grade(find("書く", 7), "きいて", true), "retry");
assert.equal(grade(first, "よんて", true), "wrong");
const verbs = [0, 1, 2];
assert.equal(pool(verbs, [2, 6], false).length, 0);
assert.equal(pool(verbs, [0, 1, 2, 6], false).length, 246);
assert.equal(pool(verbs, [0, 1, 2, 6], true).length, 492);
assert.ok(cards.every((c) => words[c.i].jp[c.f] && words[c.i].jp[c.t]));
const random = Math.random;
try {
  Math.random = () => 0;
  for (const [mixed, selected, base] of [
    [false, [1, 6], 1],
    [false, [0, 2], 0],
    [true, [6, 2], null],
  ]) {
    const deck = pool(verbs, selected, mixed);
    const memory = fresh(),
      ids = [];
    for (let i = 0; i < 100; i++) {
      const card = next(memory, deck, ids, true);
      assert.ok(selected.includes(card.f) && selected.includes(card.t));
      if (base !== null) assert.equal(card.f, base);
      ids.push(card.id);
      record(memory, card, true);
      assert.ok(
        ids.slice(-10).filter((id) => id.startsWith("same")).length <= 1,
      );
    }
    assert.equal(ids.filter((id) => id.startsWith("same")).length, 10);
  }
} finally {
  Math.random = random;
}
const typedGrade = (card, text, keys, retried = false) =>
  grade(card, text, false, retried, { prefix: "", keys });
assert.equal(typedGrade(eat, "らべました", "rabemashita"), "retry");
assert.equal(typedGrade(eat, "たべなした", "tabenashita"), "retry");
assert.equal(typedGrade(eat, "たべなした", "tabenashita", true), "wrong");
assert.equal(typedGrade(eat, "たべなした", "tabemashita"), "wrong");
assert.equal(grade(eat, "たべなした"), "wrong");
assert.equal(typedGrade(eat, "たべましした", "tabemashishita"), "wrong");
assert.equal(typedGrade(eat, "たべまちた", "tabemachita"), "wrong");
assert.equal(typedGrade(first, "よんて", "yonte"), "wrong");
assert.equal(typedGrade(find("書く", 1), "かくます", "kakumasu"), "wrong");
assert.equal(typedGrade(find("着る", 1), "きます", "kimasu"), "correct");
for (const [w, label, expected] of [
  ["読む", "Polite negative past", "読みませんでした"],
  ["食べる", "Polite negative past", "食べませんでした"],
  ["来る", "Polite negative past", "きませんでした"],
  ["する", "Polite negative past", "しませんでした"],
  ["高い", "Polite negative past", "高くありませんでした"],
  ["いい", "Polite negative past", "よくなかったです"],
  ["静か", "Polite negative past", "静かではありませんでした"],
  ["読む", "Progressive · Polite negative past", "読んでいませんでした"],
  ["読む", "Potential · Polite negative past", "読めませんでした"],
  ["読む", "Desire · Polite negative past", "読みたくなかったです"],
  ["来る", "Volitional · Polite", "きましょう"],
  ["書く", "Passive · Negative past", "書かれなかった"],
  ["する", "Causative · Polite", "させます"],
])
  assert.equal(
    grade(find(w, forms.indexOf(label)), expected),
    "correct",
    expected,
  );
assert.equal(grade(eat, "飲べました"), "retry");
assert.equal(grade(eat, "飲べました", false, true), "wrong");
assert.equal(grade(eat, "飲べません"), "wrong");
assert.equal(grade(eat, "たべませんでした"), "wrong");
assert.equal(grade(first, "詠んで"), "retry");
assert.equal(grade(first, "詠んて"), "wrong");
assert.equal(grade(find("勉強する", 5), "勉教しました"), "retry");
assert.equal(grade(find("来る", 2), "きない"), "wrong");
assert.equal(grade(find("静か", 15), "賑やかではありませんでした"), "retry");
