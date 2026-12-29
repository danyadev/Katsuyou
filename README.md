# Katsuyō

Japanese conjugation practice in Vue 3, TypeScript and TSX. Use Node 24 and Yarn classic.

- `yarn install --frozen-lockfile` installs dependencies.
- `yarn dev` serves http://localhost:5194.
- `yarn build` type-checks and builds the site and standalone dist/Katsuyo.html.
- `yarn test` checks the card pool, reviews and grading. After building, `yarn smoke` uses installed Chrome to exercise the standalone version.

Settings and reviews stay in localStorage. Keep using the same address or file path to retain them. Word and form indices are persistent IDs. Append new entries instead of reordering.

## Practice forms

Select at least two forms. By default only selected Plain and Polite forms can start a question. Enable “Start from different forms” to start from any selected form. Every selected form can be a target. Optional no-change questions use eligible starting forms and are excluded from the count.

## Reviews

The key is word + source + target. A miss schedules the same question after two other answers. Successful reviews increase that gap to five and twelve. If the pool is too small the gap may shrink. No adjacent repeats, even across sessions. A new session brings outstanding reviews forward within the chosen filters. Retirement requires three successful scheduled recalls, with at least one in a later session. No extra questions are appended. Optional unchanged questions occur after at least five normal questions, with at least nine intervening questions. They can be postponed by ordinary reviews.

## Kana safeguards

For live romaji, the field tracks consecutive single-letter insertions at the end of the current answer. Only this in-memory run is tested. Editing elsewhere, pasting or IME composition clears the evidence. Submission and leaving the question discard it. No typing history is persisted.

A wrong invariant stem or kanji with the full correct ending gets one blind retry, even if the answer spells a different word. Other forms of the same word are excluded. This rule takes precedence over keyboard proximity.

For other live romaji slips, a single neighboring QWERTY key must reproduce an accepted reading when replayed through the live converter. Require exactly one changed kana, in the invariant stem or a listed common ending. Reject known deck forms, small kana changes, ん substitutions and voicing changes. Direct Japanese answers use conservative lookalike or transposition checks. Repeated kana alone never earn a retry. The learner gets one blind retry and must still supply the correct form. The rules cannot establish intent or rule out words outside the deck.

Background reading includes [Japanese typo extraction and filtering](https://aclanthology.org/2020.acl-srw.31/) and [Tofugu’s hiragana comparisons](https://www.tofugu.com/japanese/learn-hiragana/). The rules and thresholds are project choices. No measured accuracy is implied.
