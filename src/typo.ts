import { toHiragana } from "wanakana";
export function convert(text: string, live: boolean) {
  return text.replace(/[a-zA-Z']+/g, (run, index: number) =>
    toHiragana(run.toLowerCase(), {
      IMEMode: live && index + run.length === text.length,
    }),
  );
}
// Only the portion shared by every conjugation can be treated as copied text.
function invariant(forms: string[]) {
  let prefix = forms[0]!;
  while (prefix && !forms.every((s) => s.startsWith(prefix)))
    prefix = prefix.slice(0, -1);
  return prefix;
}
// Match the entire inflected portion, including godan sound changes.
// Choose the stem by input script so kanji with long readings work too.
export function stemSlip(
  input: string,
  valid: string[],
  jp: string[],
  kana: string[],
) {
  if (
    !/^[ぁ-ん一-龯々]+$/.test(input) ||
    jp.includes(input) ||
    kana.includes(input)
  )
    return false;
  const written = /[一-龯々]/.test(input);
  const stem = invariant(written ? jp : kana);
  if (!stem || input.startsWith(stem)) return false;
  return valid.some((answer) => {
    if (!answer.startsWith(stem)) return false;
    const ending = answer.slice(stem.length);
    return ending.length > 0 && input.endsWith(ending);
  });
}
const lookalikes = [
  "ぬめ",
  "ねれわ",
  "るろ",
  "さき",
  "はほ",
  "あお",
  "たな",
  "ちさ",
  "いり",
  "まほ",
  "くし",
  "つう",
  "すむ",
  "けは",
  "こに",
  "そん",
];
const simple =
  /^[あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわ]$/;
export function possibleSlip(
  input: string,
  answer: string,
  forms: string[],
  visible: string,
  known: boolean,
) {
  const stem = invariant(forms);
  let i = 0;
  while (i < input.length && input[i] === answer[i]) i++;
  const a = answer[i],
    b = input[i];
  if (!b || input.length < 3) return false;
  const copied = (end: number) =>
    end <= stem.length && (known || visible.startsWith(stem.slice(0, end)));
  if (
    a &&
    simple.test(a) &&
    simple.test(b) &&
    copied(i + 1) &&
    input.slice(i + 1) === answer.slice(i + 1) &&
    lookalikes.some((pair) => pair.includes(a) && pair.includes(b))
  )
    return true;
  // Mechanical slips inside a copied stem or a fixed multi-kana ending.
  const fixed = [
    "ました",
    "ません",
    "なかった",
    "ている",
    "でいる",
    "かった",
    "くない",
  ].find((x) => answer.endsWith(x));
  const inside = (from: number, end: number) =>
    copied(end) || (!!fixed && from >= answer.length - fixed.length);
  return (
    !!a &&
    simple.test(a) &&
    simple.test(b) &&
    inside(i, i + 2) &&
    input[i + 1] === a &&
    answer[i + 1] === b &&
    input.slice(i + 2) === answer.slice(i + 2)
  );
}

export type TypedRun = { prefix: string; keys: string };
const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const positions = rows.flatMap((row, y) =>
  [...row].map((key, i) => ({ key, x: i + [0, 0.25, 0.75][y]!, y })),
);
const neighbors = new Map(
  positions.map(({ key, x, y }) => [
    key,
    positions
      .filter(
        (p) =>
          p.key !== key && Math.abs(p.y - y) <= 1 && Math.abs(p.x - x) <= 1,
      )
      .map((p) => p.key),
  ]),
);

// Reproduce incremental IME conversion, including ambiguous n and doubled consonants.
function replay(prefix: string, keys: string) {
  let text = prefix;
  for (const key of keys) text = convert(text + key, true);
  return toHiragana(convert(text, false));
}
function safeDifference(input: string, answer: string, stem: string) {
  if (input.length !== answer.length || input.length < 3) return false;
  const i = [...answer].findIndex((a, j) => input[j] !== a);
  if (i < 0 || input.slice(i + 1) !== answer.slice(i + 1)) return false;
  const a = answer[i]!,
    b = input[i]!;
  if (
    /[ぁぃぅぇぉゃゅょっん]/.test(a + b) ||
    a.normalize("NFD")[0] === b.normalize("NFD")[0]
  )
    return false;
  if (i < stem.length) return true;
  // Avoid the changing verb stem, te/ta sound changes and voice markers.
  return [
    "ました",
    "ます",
    "ません",
    "ない",
    "なかった",
    "です",
    "でした",
    "たい",
    "いる",
  ].some((end) => answer.endsWith(end) && i >= answer.length - end.length);
}
export function neighboringSlip(
  { prefix, keys }: TypedRun,
  input: string,
  valid: string[],
  forms: string[],
) {
  if (
    !keys.length ||
    keys.length > 48 ||
    prefix.length > 32 ||
    replay(prefix, keys) !== input
  )
    return false;
  const stem = invariant(forms);
  const allowed = valid.filter(
    (answer) =>
      /^[ぁ-ん]+$/.test(answer) && safeDifference(input, answer, stem),
  );
  if (!allowed.length) return false;
  for (let i = 0; i < keys.length; i++) {
    for (const replacement of neighbors.get(keys[i]!) ?? []) {
      const corrected = keys.slice(0, i) + replacement + keys.slice(i + 1);
      if (allowed.includes(replay(prefix, corrected))) return true;
    }
  }
  return false;
}
