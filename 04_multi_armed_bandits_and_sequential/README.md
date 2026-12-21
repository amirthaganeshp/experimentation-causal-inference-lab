# 04 · Multi-Armed Bandits (MAB) & Sequential Testing

Unlike a traditional A/B test that locks traffic into fixed splits (e.g., 50/50) until the end, a **Multi-Armed Bandit** dynamically shifts traffic toward better-performing variants in real time while still exploring uncertain options.

## 1. Traditional A/B Testing vs Multi-Armed Bandits

| Dimension | Traditional A/B Testing | Multi-Armed Bandits (MAB) |
|---|---|---|
| **Traffic Allocation** | Fixed throughout the test (e.g., 50% / 50%) | Adaptive; automatically routes more traffic to winning variants |
| **Primary Goal** | **Statistical inference:** prove *why* a variant works and measure exact lift | **Regret minimization:** maximize total conversions/revenue *during* the test |
| **Opportunity Cost** | High — losing variants keep getting 50% of traffic | Low — losing variants are quickly starved of traffic |
| **Best Used For** | Core product changes, long-term strategy, high rigor | Time-sensitive headlines, ad creatives, promos, dynamic recs |

## 2. Exploration vs Exploitation
- **Exploration:** Sending traffic to uncertain variants to gather data and check if they might actually be the winner.
- **Exploitation:** Sending traffic to the current top-performing variant to maximize immediate reward.

## 3. Common Bandit Algorithms & Extensions
- **Epsilon-Greedy (`ε`-Greedy):** Exploits the current winner most of the time (e.g., `90%`) and randomly explores others (`10%`).
- **Thompson Sampling:** Uses Bayesian probability distributions (e.g., Beta priors) for each variant's conversion rate, sampling randomly to naturally balance explore/exploit as certainty grows.
- **Upper Confidence Bound (UCB):** Picks variants using `current average + uncertainty bonus` (the bonus shrinks as a variant gets more traffic).
- **Contextual Bandits:** Uses user features (device, location, browsing history) to pick the best variant *per user* — bridging experimentation and personalization.

## 4. Key Causal Inference Caveat
Because bandits change traffic weights dynamically based on past outcomes, **standard A/B test p-values and confidence intervals become biased**.
- To estimate true causal lift from bandit logs, apply **Inverse Probability Weighting (IPW)** using the recorded assignment probabilities at each step.

## 5. Sequential Testing (Safe Early Stopping in A/B Tests)
Peeking at `p < 0.05` daily inflates false positives from `5%` to `20–30%+`.
- **Alpha-Spending (O'Brien–Fleming):** Strict tiny `α` threshold early, loosening toward `0.05` at the planned horizon.
- **mSPRT (Mixture Sequential Probability Ratio Test):** Always-valid p-values allowing safe continuous monitoring.
- **Multiple Comparisons:** Apply **Bonferroni** (strict FWER) or **Benjamini–Hochberg (BH)** (FDR) when testing many metrics or subgroups.
