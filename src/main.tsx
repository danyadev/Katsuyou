import { convert, type TypedRun } from "./typo.ts";
import { createApp, ref, reactive, watch } from "vue";
import {
  BookOpen,
  ArrowRight,
  Settings2,
  Check,
  RotateCcw,
} from "lucide-vue-next";
import {
  fresh,
  forms,
  mainForms,
  advancedForms,
  variants,
  groups,
  words,
  pool,
  grade,
  normalized,
  next,
  record,
  start,
  type Card,
} from "./core.ts";
import "./styles.css";
const key = "katsuyo.v1";
let saved;
try {
  saved = JSON.parse(localStorage.getItem(key) || "null");
} catch {}
const m: ReturnType<typeof fresh> = saved?.m ?? fresh();
const config = reactive<{
  types: number[];
  targets: number[];
  mixed: boolean;
  tricks: boolean;
  n: number;
  black?: boolean;
  furigana?: boolean;
  showType?: boolean;
}>(
  saved?.config ?? {
    types: [0, 1, 2, 3, 4],
    targets: [0, 1, 2, 3, 4, 7],
    mixed: false,
    tricks: false,
    n: 20,
    black: true,
  },
);
Reflect.deleteProperty(config, "kana");
config.black ??= true;
function theme() {
  document.documentElement.classList.toggle("black", config.black);
}
theme();
let retried = false;
const warning = ref(false);
function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ m, config }));
  } catch {
    warning.value = true;
  }
}
watch(config, save, { flush: "sync" });
const page = ref("setup"),
  input = ref(""),
  status = ref(""),
  history = ref<{ c: Card; answer: string; ok: boolean }[]>([]),
  current = ref<Card>();
let cards: Card[] = [];
function begin() {
  cards = pool(config.types, config.targets, config.mixed);
  history.value = [];
  start(m);
  advance();
}
function advance() {
  typed = undefined;
  composing = false;
  retried = false;
  input.value = status.value = "";
  const h = history.value;
  current.value =
    h.length >= config.n
      ? undefined
      : next(
          m,
          cards,
          h.map((x) => x.c.id),
          config.tricks,
        );
  page.value = current.value ? "practice" : "results";
  save();
}
let composing = false;
let typed: TypedRun | undefined;
function updateAnswer(e: Event) {
  if (composing || (e as InputEvent).isComposing) return;
  const field = e.target as HTMLInputElement;
  const raw = field.value;
  const caret = field.selectionStart ?? raw.length;
  const event = e as InputEvent;
  const key = event.data;
  if (
    event.inputType === "insertText" &&
    key &&
    /^[a-z']$/i.test(key) &&
    caret === raw.length &&
    raw === input.value + key
  ) {
    typed = typed
      ? { prefix: typed.prefix, keys: typed.keys + key.toLowerCase() }
      : { prefix: input.value, keys: key.toLowerCase() };
  } else typed = undefined;
  const value = convert(raw, true);
  if (raw !== value) {
    const pos = convert(raw.slice(0, caret), true).length;
    field.value = value;
    field.setSelectionRange(pos, pos);
  }
  input.value = value;
  status.value = "";
}
function submit() {
  if (composing) return;
  if (status.value === "correct" || status.value === "wrong") {
    advance();
    return;
  }
  const c = current.value!;
  input.value = convert(input.value, false);
  const readings = (m.readings ??= []);
  status.value = grade(c, input.value, readings.includes(c.i), retried, typed);
  typed = undefined;
  if (status.value === "retry") {
    retried = true;
    return;
  }
  if (status.value === "fix") return;
  const ok = status.value === "correct";
  if (
    ok &&
    !retried &&
    normalized(input.value) === words[c.i]!.kana[c.t] &&
    !readings.includes(c.i)
  )
    readings.push(c.i);
  record(m, c, ok);
  history.value.push({ c, ok, answer: input.value });
  save();
}
const show = (c: Card, t: number) => words[c.i]!.jp[t];
function option(
  id: number,
  selected: number[],
  label: string,
  accessible = label,
) {
  return (
    <label key={id}>
      <input
        aria-label={accessible}
        type="checkbox"
        checked={selected.includes(id)}
        onChange={() => {
          const j = selected.indexOf(id);
          if (j < 0) selected.push(id);
          else selected.splice(j, 1);
        }}
      />
      {label}
    </label>
  );
}
function advanced(base: number) {
  const rows = variants.filter((v) => v.base === base);
  const count = rows.filter((v) => config.targets.includes(v.id)).length;
  return (
    <div key={base} class="family">
      {option(base, config.targets, forms[base]!)}
      {rows.length > 0 && (
        <details>
          <summary aria-label={forms[base] + " variants"}>
            {count ? count + " selected" : "Variants"}
          </summary>
          <div>
            {rows.map((v) =>
              option(v.id, config.targets, forms[v.mod]!, forms[v.id]!),
            )}
          </div>
        </details>
      )}
    </div>
  );
}
function setup() {
  const bases = [0, 1].filter((f) => config.targets.includes(f));
  const available = pool(config.types, config.targets, config.mixed);
  const size = available.length;
  const wordCount = new Set(available.map((c) => c.i)).size;
  const valid = Number.isInteger(config.n) && config.n >= 1 && config.n <= 500;
  const reviews = Object.keys(m.traces).filter((k) => k.startsWith("e")).length;
  return (
    <>
      <div class="grid">
        <section class="selection">
          <div class="columns">
            <div class="options">
              <h2>Main forms</h2>
              {mainForms.map((i) => option(i, config.targets, forms[i]!))}
            </div>
            <div class="options">
              <h2>Advanced forms</h2>
              {advancedForms.map(advanced)}
            </div>
          </div>
          <hr />
          <div class="options">
            <h2>Word groups</h2>
            {groups.map((label, i) => option(i, config.types, label))}
          </div>
          <p>
            {size.toLocaleString()} exercises across {wordCount} words ·
            Excludes no-change questions
          </p>
        </section>
        <section>
          <h2>
            <Settings2 size={20} /> Session
          </h2>
          <h3>Questions</h3>
          <div class="chips">
            {[10, 20, 50, 100].map((n) => (
              <button
                aria-pressed={config.n === n}
                onClick={() => (config.n = n)}
              >
                {n}
              </button>
            ))}
            <input
              aria-label="Custom length"
              type="number"
              min="1"
              max="500"
              value={config.n}
              onInput={(e) =>
                (config.n = (e.target as HTMLInputElement).valueAsNumber)
              }
            />
          </div>
          <hr />
          <label>
            <input
              type="checkbox"
              checked={config.mixed}
              onChange={() => (config.mixed = !config.mixed)}
            />
            Start from different forms
          </label>
          <p class="hint">
            {config.mixed
              ? "Any selected form can be the starting form or the answer. Select at least two forms."
              : bases.length
                ? "Start from " +
                  bases.map((f) => forms[f]).join(" or ") +
                  ". Select Plain, Polite, or both as starting forms. Any other selected form can be the answer."
                : "Select Plain or Polite as a starting form, or turn this on to start from any selected form."}
          </p>
          <label>
            <input
              type="checkbox"
              checked={config.tricks}
              onChange={() => (config.tricks = !config.tricks)}
            />
            Allow “no change” questions
          </label>
          <p class="hint">
            {config.tricks
              ? "If the word already has the requested form, enter it unchanged. At most once in 10 questions."
              : "Every question requires a change. Turn this on to occasionally repeat the given word unchanged (at most once in 10 questions)."}
          </p>
          <hr />
          <h3>Question hints</h3>
          <label>
            <input
              type="checkbox"
              checked={!!config.furigana}
              onChange={() => (config.furigana = !config.furigana)}
            />
            Show furigana above kanji
          </label>
          <label>
            <input
              type="checkbox"
              checked={!!config.showType}
              onChange={() => (config.showType = !config.showType)}
            />
            Show word type
          </label>
          <p>
            English meanings are always visible. Both hints appear after you
            answer.
          </p>
          <button class="primary" disabled={!valid || size < 2} onClick={begin}>
            Start practice <ArrowRight size={19} />
          </button>
          {size < 2 ? (
            <p role="alert">
              {!config.mixed && !bases.length
                ? "Choose Plain or Polite to start."
                : config.targets.length < 2
                  ? "Select at least two forms."
                  : "Choose a word group that supports the selected forms."}
            </p>
          ) : !valid ? (
            <p>Enter 1–500 questions.</p>
          ) : (
            <p>
              {reviews
                ? reviews + " exercises in review · Filters apply"
                : "Progress saves in this browser"}
            </p>
          )}
        </section>
      </div>
    </>
  );
}
function promptWord(c: Card, hints: boolean) {
  const word = words[c.i]!,
    jp = word.jp[c.f]!,
    kana = word.kana[c.f]!;
  const kanji = jp.match(/^[一-龯]+/)?.[0];
  if (!hints || !kanji) return jp;
  const ending = jp.slice(kanji.length);
  const reading = kana.slice(0, kana.length - ending.length);
  return (
    <>
      <ruby>
        {kanji}
        <rt>{reading}</rt>
      </ruby>
      {ending}
    </>
  );
}
function practice(c: Card) {
  const word = words[c.i]!,
    done = ["wrong", "correct"].includes(status.value),
    n = history.value.length,
    ok = status.value === "correct";
  return (
    <section class="practice">
      <div class="row">
        <button
          onClick={() => {
            typed = undefined;
            page.value = "results";
          }}
        >
          End session
        </button>
        <b>
          {n + (done ? 0 : 1)} / {config.n}
        </b>
      </div>
      <progress max={config.n} value={n} />
      <p>
        {(done || config.showType) && groups[word.g] + " · "}
        {word.meaning}
      </p>
      <div class="word" lang="ja">
        {promptWord(c, done || !!config.furigana)}
      </div>
      <div class="task">
        {forms[c.f]} <ArrowRight size={19} /> <strong>{forms[c.t]}</strong>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          key={n - (done ? 1 : 0)}
          aria-label="Answer"
          ref={(el) => {
            if (el instanceof HTMLInputElement && !done) el.focus();
          }}
          autocomplete="off"
          autocapitalize="off"
          spellcheck={false}
          readonly={done}
          placeholder="Romaji → ひらがな"
          value={input.value}
          onCompositionstart={() => {
            typed = undefined;
            composing = true;
          }}
          onCompositionend={(e) => {
            composing = false;
            updateAnswer(e);
          }}
          onInput={updateAnswer}
        />
        {status.value === "retry" && (
          <p role="alert">
            Possible kana typo. Check your answer once more. Your score hasn’t
            changed.
          </p>
        )}
        {status.value === "fix" && (
          <p role="alert">
            Check for stray characters or unfinished typing. Try again without a
            penalty.
          </p>
        )}
        {done && (
          <div class={ok ? "good" : "bad"} role="status">
            {ok ? "Correct" : "Expected"} · {show(c, c.t)}{" "}
            {word.jp[c.t] !== word.kana[c.t] && "（" + word.kana[c.t] + "）"}
            <div>
              {c.f === c.t
                ? "Already in the requested form"
                : "Dictionary form · " +
                  show(c, 0) +
                  (word.jp[0] === word.kana[0]
                    ? ""
                    : "（" + word.kana[0] + "）")}
            </div>
          </div>
        )}
        <button class="primary">
          {done
            ? n === config.n
              ? "See results"
              : "Next question"
            : "Check answer"}
          <ArrowRight size={18} />
        </button>
      </form>
    </section>
  );
}
function results() {
  const h = history.value,
    miss = h.filter((x) => !x.ok);
  return (
    <section class="practice">
      <small>SESSION RESULTS</small>
      <h1>
        {h.length - miss.length} / {h.length} correct
      </h1>
      <p>
        {miss.length
          ? "Missed questions return in future sessions."
          : "No missed answers."}
      </p>
      <button class="primary" onClick={begin}>
        <RotateCcw size={18} /> New session
      </button>
      <button onClick={() => (page.value = "setup")}>Change settings</button>
      {miss.map(({ c, answer }) => (
        <div class="review">
          {show(c, c.f)} → {forms[c.t]}
          <p>
            Dictionary form · {show(c, 0)} （{words[c.i]!.kana[0]}）
          </p>
          <div>
            <s>{answer}</s>　<b>{show(c, c.t)}</b>
          </div>
        </div>
      ))}
    </section>
  );
}
createApp(() => (
  <>
    <header>
      <div>
        <BookOpen /> Katsuyō <span>活用</span>
        <button
          class="theme"
          aria-pressed={config.black}
          onClick={() => {
            config.black = !config.black;
            theme();
            save();
          }}
        >
          Black theme {config.black && <Check size={15} />}
        </button>
      </div>
    </header>
    <main>
      {warning.value && (
        <p>Browser storage unavailable. Progress is temporary.</p>
      )}
      {page.value === "setup"
        ? setup()
        : page.value === "practice"
          ? practice(current.value!)
          : results()}
    </main>
  </>
)).mount("#app");
