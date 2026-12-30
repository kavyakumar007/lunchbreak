# Eight simulated students, sixteen search tasks

Each profile is fictional. These are AI-authored role-play scenarios run against the actual search engine. The observations below report program behaviour. No one was recruited, interviewed, timed or asked for a rating. Each request stands alone.

## What the students were trying to do

| Profile | First request and result | Second request and result | Implication |
|---|---|---|---|
| Asha, engineering lab | Fit a ₹200 vegetarian lunch into 30 minutes with 10 minutes to eat. Khichdi, idli and lemon rice qualify. | Losing two minutes leaves only idli. | Show eating time on each card. A single deadline can hide how little flexibility remains. |
| Ravi, hostel resident | Get the cheapest vegetarian meal under ₹180 in 25 minutes. The original parser asked for clarification. The revision puts ₹132 idli first. | Spend strictly less than ₹150. The original included ₹150 lemon rice. The revision excludes it. | Price limits and price sorting are separate decisions. |
| Meher, bilingual commuter | Ask for a light meal in mixed Hindi and English. Three dishes qualify. | Lower the budget to ₹180. Idli and lemon rice remain. | Preserve the diner’s phrasing alongside editable filters. Two examples cannot establish broad language support. |
| Kabir, after practice | Find a chicken salad for ₹240 by 20 minutes. It lands exactly on both limits. | Add a dairy restriction. The app withholds results instead of inferring ingredients. | A visible bill can be checked. An ingredient claim requires verified data. |
| Tara, missed breakfast | Ask for a filling lunch using “famished”. The original failed to classify it. The revision prioritises dosa and wraps. | Ask for paneer wraps within ₹220. Their ₹225 total disqualifies them despite a ₹179 menu price. | Keep appetite preferences subordinate to the bill. |
| Dev, catching a bus | Ask for the fastest choice. The original asked for clarification. The revision puts idli first at 11–16 minutes. | Request lemon rice in less than 20 minutes. Its upper estimate of 20 minutes now excludes it. | Use the latest estimate for eligibility. |
| Isha, ingredient concerns | Disclose a peanut allergy. The app asks for verification. | Try “no groundnuts”. The original stopped on a generic negation. The revision explains the ingredient limitation. | A generic pause and a helpful explanation both satisfy the basic check. Test the quality of the explanation separately. |
| Noor, studying between lectures | Use “nibble” to ask for a small meal. The revision ranks light options. | Request a meal for two. The revision makes the one-person scope explicit. | State unsupported constraints before showing results. |

## Scorecard

| Checks | Initial | Revised |
|---|---:|---:|
| Eight personas with two requests each | 10/16 | 16/16 |
| Earlier development suite | 36/38 | 38/38 |
| Additional prompts written after the changes | Unmeasured | 8/8 |

The first two suites informed the changes. They test for regressions. The final eight are nearby variations by the same author. These results do not measure conversion, time saved, satisfaction, or real-world accuracy.

## Scoring and limitations

A successful search must return the full expected set. Where specified it must also get the delivery limit, first-ranked meal and preference right. “Check” requires a clarification with no recommendations. An empty eligible set is a valid outcome for an impossible request. A result marked “Check” is different from a valid empty set. The raw results include ordering, interpreted constraints and failure reasons.

- [Before and after, by prompt](../evidence/student-scenarios.json)
- [Eight additional requests](../evidence/fresh.json)
- [Original engine snapshot](../tests/initial.cjs)
- [Current engine](../src/engine.js)

Dish IDs in the extra requests follow the menu photo positions. 0 is khichdi, 1 idli, 2 wraps, 3 salad, 4 thali, 5 biryani, 6 dosa, 7 lemon rice and 8 pizza. A string such as 017 denotes the set of dishes 0, 1 and 7.

## Product decisions

1. **Protect hard limits first.** Explicit “less than” and “below” now exclude equality. For whole rupees and minutes that means a maximum one unit lower. The more conversational “under” still means “up to” in this prototype. Visible chips show the interpretation. Test whether diners agree.
2. **Separate sorting from filtering.** “Fastest” and “cheapest” select a visible sort option without widening the eligible set.
3. **Expand preference examples.** Added four labelled phrases for hearty and light meals. The change fixes known vocabulary gaps. The next iteration needs a fresh, independently labelled query set.
4. **Explain uncertainty.** Keep a clear refusal for unverified ingredient constraints. Some phrasing will still be missed. Never use this prototype for an allergy decision.
