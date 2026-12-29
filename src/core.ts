import {
  stemSlip,
  possibleSlip,
  neighboringSlip,
  type TypedRun,
} from "./typo.ts";
import { toHiragana } from "wanakana";
export const groups = [
  "Godan",
  "Ichidan",
  "Irregular",
  "い adjective",
  "な adjective",
];
export const forms = [
  "Plain",
  "Polite",
  "Negative",
  "Past",
  "Negative past",
  "Polite past",
  "Polite negative",
  "て form",
  "Progressive",
  "Desire",
  "Volitional",
  "Potential",
  "Imperative",
  "Passive",
  "Causative",
  "Polite negative past",
];
// Storage uses the original indices. Display order is independent.
export const mainForms = [0, 1, 2, 6, 5, 15, 3, 4, 7];
export const advancedForms = [8, 9, 10, 11, 12, 13, 14];
export const variants = advancedForms.flatMap((base) => {
  const modifiers =
    base === 12 ? [] : base === 10 ? [1] : [1, 2, 6, 5, 15, 3, 4];
  return modifiers.map((mod) => {
    const id = forms.push(forms[base] + " · " + forms[mod]) - 1;
    return { id, base, mod };
  });
});

const lists = [
  "書く:かく:write 聞く:きく:listen 歩く:あるく:walk 泳ぐ:およぐ:swim 急ぐ:いそぐ:hurry 話す:はなす:speak 出す:だす:submit 待つ:まつ:wait 立つ:たつ:stand 死ぬ:しぬ:die 遊ぶ:あそぶ:play 飛ぶ:とぶ:fly 読む:よむ:read 飲む:のむ:drink 休む:やすむ:rest 買う:かう:buy 会う:あう:meet 使う:つかう:use 帰る:かえる:return 走る:はしる:run 取る:とる:take 作る:つくる:make 乗る:のる:ride 売る:うる:sell",
  "食べる:たべる:eat 見る:みる:see 起きる:おきる:wake 寝る:ねる:sleep 教える:おしえる:teach 開ける:あける:open 閉める:しめる:close 着る:きる:wear 借りる:かりる:borrow 忘れる:わすれる:forget 考える:かんがえる:think 信じる:しんじる:believe",
  "行く:いく:go 来る:くる:come する:する:do 勉強する:べんきょうする:study 料理する:りょうりする:cook",
  "高い:たかい:expensive 安い:やすい:cheap 寒い:さむい:cold 暑い:あつい:hot 新しい:あたらしい:new 古い:ふるい:old 大きい:おおきい:big 小さい:ちいさい:small 楽しい:たのしい:fun いい:いい:good",
  "静か:しずか:quiet 元気:げんき:healthy 便利:べんり:convenient 好き:すき:liked 有名:ゆうめい:famous 簡単:かんたん:easy 綺麗:きれい:pretty",
];
function basic(w: string, g: number, kana: boolean) {
  const root = w.slice(0, -1);
  if (g === 3) {
    const s = w === "いい" ? "よ" : root;
    return [
      w,
      w + "です",
      s + "くない",
      s + "かった",
      s + "くなかった",
      s + "かったです",
      s + "くないです",
      s + "くて",
    ];
  }
  if (g === 4)
    return [
      "だ",
      "です",
      "じゃない",
      "だった",
      "じゃなかった",
      "でした",
      "じゃないです",
      "で",
    ].map((x) => w + x);
  const j = "うくぐすつぬぶむる".indexOf(w.slice(-1));
  const row = (r: string) => root + r[j];
  let stem = row("いきぎしちにびみり"),
    a = row("わかがさたなばまら"),
    e = row("えけげせてねべめれ"),
    te =
      root +
      ["って", "いて", "いで", "して", "って", "んで", "んで", "んで", "って"][
        j
      ],
    vol = row("おこごそとのぼもろ") + "う",
    pot = e + "る",
    imp = e,
    pass = a + "れる",
    cause = a + "せる";
  if (g === 1) {
    stem = a = root;
    te = root + "て";
    vol = root + "よう";
    imp = root + "ろ";
    pot = pass = root + "られる";
    cause = root + "させる";
  }
  if (g === 2) {
    if (w.endsWith("する")) {
      let s = w.slice(0, -2);
      stem = a = s + "し";
      te = stem + "て";
      vol = stem + "よう";
      pot = s + "できる";
      imp = stem + "ろ";
      pass = s + "される";
      cause = s + "させる";
    } else if (w === "来る" || w === "くる") {
      stem = kana ? "き" : "来";
      a = kana ? "こ" : "来";
      te = stem + "て";
      vol = a + "よう";
      imp = a + "い";
      pot = pass = a + "られる";
      cause = a + "させる";
    } else te = root + "って";
  }
  return [
    w,
    stem + "ます",
    a + "ない",
    te.replace(/て$/, "た").replace(/で$/, "だ"),
    a + "なかった",
    stem + "ました",
    stem + "ません",
    te,
    te + "いる",
    stem + "たい",
    vol,
    pot,
    imp,
    pass,
    cause,
    stem + "ませんでした",
  ];
}
function conjugate(w: string, g: number, kana: boolean) {
  const result = basic(w, g, kana);
  if (g >= 3) {
    // Keep verb-only indices unavailable to adjectives.
    result[15] = result[4] + "です";
  } else {
    for (const { id, base, mod } of variants) {
      const derived = result[base]!;
      if (base === 10) result[id] = result[1]!.slice(0, -2) + "ましょう";
      else if (base === 9 && mod === 15)
        result[id] = derived.slice(0, -1) + "くなかったです";
      else result[id] = basic(derived, base === 9 ? 3 : 1, kana)[mod]!;
    }
  }
  return result;
}
export const words = lists.flatMap((list, g) =>
  list.split(" ").map((entry) => {
    const [w = "", r = "", meaning] = entry.split(":");
    return {
      w,
      g,
      meaning,
      jp: conjugate(w, g, false),
      kana: conjugate(r, g, true),
    };
  }),
);
export type Card = {
  id: string;

  i: number;
  f: number;
  t: number;
};
export function pool(types: number[], targets: number[], mixed: boolean) {
  const bases = mixed ? targets : targets.filter((f) => f === 0 || f === 1);
  const cards: Card[] = [];
  words.forEach(({ g, jp }, i) => {
    if (!types.includes(g)) return;
    for (const t of targets)
      if (jp[t])
        for (const f of bases) {
          if (!jp[f] || jp[f] === jp[t]) continue;
          cards.push({
            i,
            f,
            t,
            id: [i, f, t].join("-"),
          });
        }
  });
  return cards;
}
const dictionary = new Set(words.flatMap((w) => [...w.jp, ...w.kana]));
export function normalized(raw: string) {
  return toHiragana(raw.normalize("NFKC").trim().toLowerCase());
}
export function grade(
  c: Card,
  raw: string,
  known = false,
  retried = false,
  typed?: TypedRun,
) {
  const { jp, kana, g, w } = words[c.i]!,
    t = c.t;
  const input = normalized(raw);
  const valid = [jp[t]!, kana[t]!];
  if (g === 4) valid.push(...valid.map((x) => x.replace("じゃ", "では")));
  const variant = variants.find((v) => v.id === t);
  const adjective = g >= 3 || variant?.base === 9;
  if (adjective && (variant?.mod ?? t) === 15)
    valid.push(
      ...valid.map((x) => x.replace(/なかったです$/, "ありませんでした")),
    );
  if (adjective && (variant?.mod ?? t) === 6)
    valid.push(...valid.map((x) => x.replace("ないです", "ありません")));
  if (t === 8 || variant?.base === 8)
    valid.push(
      ...valid.map((x) => x.replace(/([てで])い(?=る|ま|な|た)/, "$1")),
    );
  if (t === 12 && w.endsWith("する"))
    valid.push(...valid.map((x) => x.replace(/しろ$/, "せよ")));
  if (w === "いい" && t <= 1)
    valid.push(
      ...valid.map((x) => x.replace("いい", "よい")),
      valid[0]!.replace("いい", "良い"),
    );
  if (valid.includes(input)) return "correct";
  if (!input || /[a-zA-Z0-9\s]/.test(input) || /[。、！？!?.,]$/.test(input))
    return "fix";
  if (!retried && stemSlip(input, valid, jp, kana)) return "retry";
  if (
    !retried &&
    !dictionary.has(input) &&
    (typed
      ? neighboringSlip(typed, input, valid, kana)
      : valid.some((answer) => {
          const written = /[一-龯]/.test(answer);
          return possibleSlip(
            input,
            answer,
            written ? jp : kana,
            jp[c.f]!,
            !written && known,
          );
        }))
  )
    return "retry";
  return "wrong";
}
type Trace = { due: number; hits: number; last: number };
export type Memory = {
  readings?: number[];
  session: number;
  step: number;
  last?: Card;
  traces: Record<string, Trace>;
};
export function fresh(): Memory {
  return { session: 0, step: 0, traces: {} };
}
export function record(m: Memory, c: Card, ok: boolean) {
  m.last = c;
  m.step++;
  const k = "e" + c.id;
  const r = m.traces[k];
  if (!ok)
    m.traces[k] = {
      due: m.step + 2,
      hits: 0,
      last: m.session,
    };
  else if (r && r.due <= m.step - 1) {
    if (r.hits >= 2 && r.last < m.session) delete m.traces[k];
    else {
      r.hits++;
      r.due = m.step + (r.hits === 1 ? 5 : r.hits === 2 ? 12 : 10000);
    }
  }
}
export function next(
  m: Memory,
  cards: Card[],
  seen: string[],
  tricks: boolean,
): Card | undefined {
  const last = m.last;
  const eligible = cards.filter((c) => c.id !== last?.id);
  const spaced = eligible.filter(
    (c) => (m.traces["e" + c.id]?.due ?? 0) <= m.step,
  );
  const choices = spaced.length ? spaced : eligible;
  if (!choices.length) return;
  const due = (key: string) => {
    const r = m.traces[key];
    return r && r.due <= m.step ? 10 + Math.min(20, m.step - r.due) : 0;
  };
  const used = new Set(seen);
  const score = (c: Card) =>
    due("e" + c.id) +
    (used.has(c.id) ? -2 : 0) +
    (c.i === last?.i ? -1 : 0) +
    Math.random();
  let best = choices[0]!,
    high = -Infinity;
  for (const c of choices) {
    const s = score(c);
    if (s > high) {
      best = c;
      high = s;
    }
  }
  if (
    high < 5 &&
    tricks &&
    seen.length >= 5 &&
    !seen.slice(-9).some((id) => id.startsWith("same")) &&
    Math.random() < 0.1
  ) {
    const shuffled = choices.slice();
    const pick = Math.floor(Math.random() * shuffled.length);
    const rotated = shuffled.slice(pick).concat(shuffled.slice(0, pick));
    const source = rotated
      .filter((c) => c.i !== last?.i)
      .sort(
        (a, b) =>
          due("esame" + b.i + "-" + b.f) - due("esame" + a.i + "-" + a.f),
      )[0];
    if (source)
      return {
        ...source,
        t: source.f,
        id: "same" + source.i + "-" + source.f,
      };
  }
  return best;
}
export function start(m: Memory) {
  m.session++;
  for (const k of Object.keys(m.traces))
    if (k.startsWith("s")) delete m.traces[k];
  for (const r of Object.values(m.traces))
    if (r.last < m.session) r.due = Math.min(m.step, r.due);
}
