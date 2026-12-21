# 00 · Start Here: Plain-English Glossary (Zero Jargon!)

If A/B testing and causal inference are **completely new to you**, start here! Every term in this repo is explained in simple everyday English with a concrete example.

---

## 1. Core A/B Testing Terms

| Term | Plain-English Meaning | Everyday Example |
|---|---|---|
| **Control vs Treatment** | **Control** = current version (A). **Treatment** = new change you're testing (B). | Old gray "Buy" button vs new green "Buy" button. |
| **Randomization** | Flipping a fair coin to put each user into A or B. | Makes both groups equally full of night owls, big spenders, mobile users, etc. |
| **Counterfactual** | *"What would have happened if we had NOT made this change?"* | Since one person can't be in both worlds, the **Control group** represents that alternate world! |
| **Confounder** | A hidden third factor that mixes up cause and effect. | Ice cream sales and drowning both rise in summer — **summer heat** is the confounder! |
| **ATE (Average Treatment Effect)** | The average difference in outcome caused by the change across everyone. | *"On average, the new button raised checkout conversion by +1.2%."* |
| **ITT (Intent-to-Treat)** | Comparing **everyone originally assigned** to A vs B — even if some ignored the feature. | Protects fairness! If you only keep people who clicked, you create bias. |
| **TOT (Treatment on the Treated)** | Measuring the effect *only* on people who actually used/complied with the feature. | Useful second metric when not everyone adopts an optional feature. |

---

## 2. Planning & Safety Terms

| Term | Plain-English Meaning | Everyday Example |
|---|---|---|
| **Baseline (`p₀`)** | Your current conversion rate *before* the test. | Currently 10 out of 100 visitors buy (`p₀ = 10%`). |
| **MDE (Minimum Detectable Effect)** | The **smallest improvement** worth caring about. | *"If the lift is smaller than +1.0%, it's not worth the engineering cost."* |
| **Alpha (`α`, False Positive)** | Odds of getting fooled by luck into shipping a useless change. | Standard `α = 0.05` (5% false-alarm limit). |
| **Power (`1 − β`)** | Odds of **catching a real win** when one actually exists. | Standard `80%` power (only 20% chance of missing a real improvement). |
| **A/A Test** | Comparing **old version vs old version** before a real test. | Confirms your test setup doesn't falsely scream "Winner!" on identical pages. |
| **SRM (Sample Ratio Mismatch)** | Your 50/50 split accidentally gave skewed counts (like 53% vs 47%). | **Stop sign!** Usually a bug, bot filter mismatch, or dropped tracking event. |
| **Peeking Problem** | Checking results every day and stopping the moment you see a green win. | Inflates fake wins from `5%` up to `25%+`! Wait for your planned end date (or use sequential testing). |
| **Guardrail Metric** | A "do not break this!" safety metric. | Even if sales rise, don't ship if **page crashes** or **load time** spikes! |

---

## 3. Speed-Up & Advanced A/B Terms

| Term | Plain-English Meaning | Everyday Example |
|---|---|---|
| **CUPED** | Removing each user's *past* habit noise before comparing A vs B. | Some shoppers always spend $500; subtracting last month's spend makes the real lift pop out ~2× faster! |
| **Novelty Effect** | Users click more at first *only because it's shiny and new*. | A bright flashing banner gets clicks on Day 1, then gets ignored by Day 14. |
| **Winner's Curse** | The first big winning result is often slightly luckier/exaggerated than reality. | Always validate major launches with a small long-term **holdout**. |
| **HTE / Uplift** | Different groups react differently (a feature can help one group and hurt another). | Helps mobile users (+4%), hurts desktop users (−2%) — average hides both! |
| **mSPRT / Alpha-Spending** | Special math rules that let you peek safely without inflating false alarms. | Strict tiny bar early on; normal `0.05` bar at the finish line. |
| **Bonferroni / BH (FDR)** | Penalties applied when checking 20 metrics at once so luck doesn't fool you. | If you roll 20 dice, one will look lucky — these corrections keep you honest. |

---

## 4. Causal Inference (When You Can't Run an A/B Test)

| Term | Plain-English Meaning | Everyday Example |
|---|---|---|
| **DiD (Difference-in-Differences)** | Compare how much the changed group jumped *minus* how much an unchanged group jumped. | Chicago launched a billboard; compare Chicago's growth minus Detroit's growth. |
| **Parallel Trends** | Assumption that both groups were moving at the **same pace** before the launch. | If Chicago was already booming before the billboard, DiD gives you too much credit! |
| **Synthetic Control** | Mixing several unchanged cities to build a custom "fake twin" city. | `0.5 × Austin + 0.5 × Denver` matches your target city's pre-launch curve. |
| **Propensity Score (PSM)** | Pairing each user who opted in with a look-alike who did not. | Compares a 30-year-old power shopper in Loyalty vs a similar 30-year-old power shopper *not* in Loyalty. |
| **SMD (Covariate Balance)** | Score checking whether your matched groups actually look alike (`< 0.10` = good!). | Confirms apples are truly being compared to apples. |
| **RDD (Cutoff)** | Comparing people sitting *just above* vs *just below* a strict rule cutoff. | Credit score `700` (approved) vs `699` (denied) — almost identical people! |
| **IV (Instrumental Variable)** | Using an outside random nudge to untangle a hidden confounder. | Using a random mail flyer as a nudge to study the effect of a class people choose to attend. |
| **DoubleML** | Using ML models to clean out messy nonlinear confounders before measuring lift. | Handles dozens of user attributes without assuming straight lines. |
| **Switchback Test** | Flipping the *whole city* ON and OFF across time blocks (1 hr ON, 1 hr OFF). | Great for Uber/DoorDash where one user's ride changes prices for everyone nearby. |
| **Mediator vs Collider (DAG)** | **Mediator:** middle step (`T→M→Y`). **Collider:** shared effect (`T→C←Y`). | Don't filter on a Mediator or Collider — you'll distort the real causal answer! |
| **Multi-Armed Bandit (MAB)** | Automatically sends more traffic to whichever option is winning *right now*. | Like testing 3 slot machines and quickly stopping coins going into the bad ones. |
| **Explore vs Exploit / Regret** | **Explore** = try uncertain options; **Exploit** = pick the best one so far; **Regret** = missed wins during learning. | Try a new restaurant sometimes (explore) vs eat at your favorite spot (exploit). |
| **IPW** | Re-weighting samples by `1 / probability of being picked` to remove bias. | Fixes biased p-values from bandits or self-selected groups. |
