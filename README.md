# Lunchbreak

**A Swiggy-inspired search prototype for students who need time to eat between classes.**

[Try Lunchbreak](https://kavyakumar007.github.io/lunchbreak/) · [36-second walkthrough](evidence/walkthrough.mp4) · [Student simulations](docs/student-tests.md) · [Evaluation workbook](evidence/evaluation.xlsx)

![Lunchbreak example showing the full cost and remaining time for each meal](docs/shortlist.png)

## The decision

A student has ₹250 and 35 minutes between classes. They need 10 minutes to eat. A ₹209 thali looks affordable on the menu but costs ₹262 with fees. An item with a 20–30 minute delivery window might arrive too late.

Lunchbreak checks **the full bill and the upper delivery estimate** before ranking dishes. A ₹175 dosa estimated at 16–22 minutes leaves 13 minutes to eat if it arrives at the end of that window. A ₹225 wrap at 19–25 minutes leaves 10.

The hypothesis is that showing those trade-offs earlier will increase the share of diners who choose a suitable meal on the first try. The prototype uses nine fictional dishes and simulated fees. It has no live Swiggy connection, checkout or real customer data.

## Try it in a minute

1. **Browse menu.** Open Homestyle veg thali to see how the ₹209 price becomes ₹262. This is a simplified comparison flow.
2. **Smart search.** Select Between classes. Compare dosa and wraps. Edit the budget to ₹150 and check which dishes remain.
3. **Tight budget.** Try the ₹120 limit and 15-minute window. The app explains the gap and waits for the diner to change their limits.
4. **Project brief → View test results.** Replay the requests that exposed problems with limits, sorting and meal preferences.

## What the tests changed

Eight fictional student profiles produced 16 scripted requests. The first build passed **10/16**. The revised build passed **16/16 on replay**. Eight additional prompts also passed. The examples are synthetic and the first set guided development. No participant behaviour or business impact has been measured.

| Failure | Product decision | Example |
|---|---|---|
| An item equal to a strict limit slipped through | Enforce “less than” and “below” before ranking | A ₹150 meal is excluded for “less than ₹150” |
| Sort requests triggered unnecessary clarification | Map “cheapest” and “fastest” to the visible sort control | Fastest puts 11–16 minute idli first |
| The model missed appetite cues | Add four labelled phrases and keep preferences editable | “Famished” favours a hearty lunch |

The earlier 38-prompt regression suite improved from 36 to 38 passes. A separate grid of 2,268 combinations checks menu eligibility across 18 budgets, 14 delivery deadlines, three diets and three sort modes. Those checks repeat the same menu. They do not represent unique users or orders.

[See the 16 scored requests](evidence/student-scenarios.json) · [Review the fresh probes](evidence/fresh.json) · [Read the test plan](docs/study.md)

## Why use a small model?

Deterministic rules calculate the bill and available time. A local nearest-neighbour classifier uses 66 labelled phrases to infer whether the diner prefers something light, hearty, comforting or spicy. Close matches influence the sort order. Weak matches get no preference. The model never invents prices or restaurant data.

An editable interpretation lets diners correct mistakes. A production version would need live inventory, fee recalculation, ETA updates and verified ingredient information. The parser handles a limited set of English and Hinglish expressions. It cannot guarantee that it recognises every restriction.

## Run and verify

Download [index.html](index.html) and open it in a browser. No installation, API key, account or server is required. All images and scripts are embedded. A feedback file is saved locally only if a tester chooses to download it.

With Node.js installed, run the following commands at the repository root. There are no third-party runtime dependencies.

```sh
npm test
npm run build
```

- [src/engine.js](src/engine.js) contains the menu, classifier, parsing and eligibility rules.
- [src/ui.js](src/ui.js) and [src/app.html](src/app.html) implement the comparison and guided examples.
- [tests/initial.cjs](tests/initial.cjs) preserves the original search engine for before-and-after testing.
- [tests/students.cjs](tests/students.cjs) scores the two engines against identical expectations.
- [tests/search.cjs](tests/search.cjs) checks regression prompts and the full combination grid.
- [tests/fresh.cjs](tests/fresh.cjs) records additional prompts. The workbook is a snapshot and the scripts regenerate the JSON files.

## Context

An independent AI-assisted product management project inspired by [Neel Sikdar’s Project 3](https://www.youtube.com/watch?v=cei8osBon0o&t=256s). Swiggy has discussed [conversational discovery](https://blog.swiggy.com/news/swiggys-generative-ai-journey-a-peek-into-the-future/) and [variable charges](https://www.swiggy.com/terms-and-conditions?is_app=true). This experiment focuses on time left to eat and the total bill. It makes no claim about the current Swiggy interface. The [menu artwork](docs/image-prompt.txt) is AI-generated.
