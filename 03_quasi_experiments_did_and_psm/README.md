# 03 · Quasi-Experiments: Difference-in-Differences (DiD) & Propensity Matching (PSM)

When you **cannot** run a randomized A/B test (e.g., legal policy, brand TV campaign, city-wide rollout, or users self-selecting into a loyalty program), use **quasi-experimental causal inference**.

## 1. Difference-in-Differences (DiD)
Compares how the **Treatment group** changed over time vs how a **Control group** changed over the same time window:

$$\hat{\tau}_{\text{DiD}} = (T_{\text{post}} - T_{\text{pre}}) - (C_{\text{post}} - C_{\text{pre}})$$

- **Key Assumption — Parallel Trends:** Without the treatment, the Treatment group would have followed the **exact same slope** as the Control group.
- **How to check:** Plot **multiple pre-treatment periods** (event study). If lines were already diverging *before* launch, DiD is biased!

## 2. Propensity Score Matching (PSM)
When users **choose** whether to opt into a feature (e.g., a loyalty program), naive comparison suffers from **selection bias** (power users opt in first!).

### 3-Step Workflow
1. **Estimate Propensity Score `e(x) = P(Treated=1 | X)`** using Logistic Regression on pre-treatment covariates `X` (age, past spend, tenure).
2. **Match** each Treated user to a Control user with nearly the **same propensity score** (Nearest Neighbor / Caliper).
3. **Check Covariate Balance** (Standardized Mean Difference **SMD < 0.10**), then compute the **ATT** (Average Treatment Effect on the Treated).

- **Big Limitation:** PSM can only adjust for **observed** confounders `X` — it cannot fix *unobserved* confounding (e.g., unmeasured user motivation).

## 3. Quick Method Picker
| Situation | Best Method |
|---|---|
| You can randomly assign users/sessions | **Randomized A/B Test** (+ **CUPED** for speed) |
| Policy/launch hit 1 region or group at a known time | **Difference-in-Differences (DiD)** (check Parallel Trends!) |
| Users self-selected into treatment; rich user attributes `X` | **Propensity Score Matching (PSM)** / IPW |
| Hidden confounder exists, but there's a random nudge/cutoff | **Instrumental Variables (IV)** or **Regression Discontinuity (RDD)** |
