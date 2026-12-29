// Only the portion shared by every conjugation can be treated as copied text.
function invariant(forms: string[]) {
  let prefix = forms[0]!;
  while (prefix && !forms.every((s) => s.startsWith(prefix)))
    prefix = prefix.slice(0, -1);
  return prefix;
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
  if (
    i > 0 &&
    simple.test(b) &&
    b === answer[i - 1] &&
    inside(i - 1, i) &&
    input.slice(i + 1) === answer.slice(i)
  )
    return true;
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
