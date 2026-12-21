# 01 · A/B Testing, Power Calculations & SRM

## 1. Anatomy of an Online Experiment
1. **Hypothesis:** *"Changing the checkout button from gray to green increases purchase conversion by at least **+0.5 percentage points** without raising error rate."*
2. **Randomization Unit:** Usually **user_id** (prevents the same person seeing two different designs). For marketplaces, consider **geo/cluster randomization** to avoid interference.
3. **Significance Level (`α`):** Probability of a **False Positive** (shipping a feature that actually does nothing). Standard: `α = 0.05` (two-sided).
4. **Statistical Power (`1 − β`):** Probability of detecting a real effect of size **MDE** when it truly exists. Standard: `80%` (`β = 0.20`).
5. **MDE (Minimum Detectable Effect):** The smallest business lift worth shipping. Smaller MDE → dramatically larger sample size!

## 2. Sample Size Formula (Two-Proportion Z-Test)
For baseline conversion `p₀` and target conversion `p₁ = p₀ + MDE` (with average `p̄ = (p₀ + p₁) / 2`):

$$n \text{ per variant} \approx \frac{\left(z_{1-\alpha/2}\sqrt{2\bar{p}(1-\bar{p})} + z_{1-\beta}\sqrt{p_0(1-p_0)+p_1(1-p_1)}\right)^2}{(p_1 - p_0)^2}$$

- **Common rule of thumb:** Cutting MDE in half requires **4× more users**!
- **Run full weeks:** Always run at least **1–2 full weeks** to capture weekday vs weekend seasonality.

## 3. Sample Ratio Mismatch (SRM) — Check *First*!
Before trusting any metric lift, check whether your 50/50 split actually received 50/50 traffic using a Chi-Square goodness-of-fit test (`p < 0.001` = **STOP & DEBUG**!).
- Common causes: bot filtering asymmetry, app-crash logging drops, redirect latency, wrong hash bucket.

## 4. The Peeking Problem
Checking `p < 0.05` every day and stopping the moment it turns green inflates your **False Positive rate from 5% to 20–30%+**!
- Fix: **Pre-commit sample size** (Fixed Horizon) OR use **Sequential Testing** (e.g., mSPRT / alpha-spending).
