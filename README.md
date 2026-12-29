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

One blind retry for a narrow list of similar kana in the invariant stem if visible or previously produced in a correct kana reading. No substitutions in conjugation endings. A duplicated kana or adjacent reversal inside a copied stem or selected fixed endings can also qualify. Exclude known deck forms, small kana and voicing substitutions. The first retry leaves progress untouched. Only a correct answer earns credit. Malformed input is separately editable. These heuristics cannot establish intent or rule out words outside the deck.

Background reading includes [Japanese typo extraction and filtering](https://aclanthology.org/2020.acl-srw.31/) and [Tofugu’s hiragana comparisons](https://www.tofugu.com/japanese/learn-hiragana/). The rules and thresholds are project choices. No measured accuracy is implied.
