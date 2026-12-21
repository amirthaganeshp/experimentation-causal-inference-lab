# 05 · Advanced Causal Methods, When A/B Breaks & Pitfalls

## 1. A/B Testing vs Quasi-Experiments & Observational Causal Inference

| Dimension | A/B Testing (RCTs) | Quasi-Experiments & Observational Causal Inference |
|---|---|---|
| **Core Mechanism** | Active random assignment into control & treatment | Statistical adjustments on historical/natural data to mimic control |
| **Confounders** | Eliminated in expectation by randomization | Must be explicitly modeled, blocked, or controlled with domain knowledge |
| **Best Used For** | UI changes, ranking, pricing, checkout flows | Macro campaigns, policy changes, outages, non-randomizable features |
| **Primary Challenge** | Sample size, novelty effects, network interference | Unobserved confounders, selection bias, structural assumptions |

## 2. The 8-Step Experimentation Checklist
1. **Hypothesis & Objective:** Clear causal question + business outcome (default two-sided `α = 0.05`).
2. **Primary Metric Spec:** Exact numerator, denominator, unit, aggregation rule, treatment window, and repeat handling.
3. **Unit of Analysis & Randomization:** `user_id` / account / device; cluster if multi-device or marketplace interference.
4. **Sample Size & Duration (MDE):** Balance sensitivity vs runtime; cover full weekday/weekend cycles.
5. **Pre-Launch Checks & Monitoring:** Validate deterministic hashing, A/A balance, logging, **SRM**, gradual ramp (`1–5%`), and guardrails.
6. **Analysis — ITT Primary:** Report **Intent-to-Treat (ITT)** with exact SE (`sqrt(p₁(1−p₁)/n₁ + p₂(1−p₂)/n₂)` or Welch's `t` for means). Use **TOT / IV** for complier effects.
7. **Multiple Comparisons & Sequential Testing:** `Bonferroni` / `BH` across metrics; `O'Brien–Fleming` alpha-spending or `mSPRT` for interim looks.
8. **Decision & Action:** Ship, ramp, iterate, or kill — reporting CI, revenue risk, and rollout plan.

## 3. When Standard A/B Tests Break (and What to Use)

| Failure Mode | Recommended Method |
|---|---|
| **High variance / slow readouts** | **CUPED** or **ANCOVA** using strictly pre-experiment covariates `X` |
| **Network effects / interference** | **Cluster/graph randomization**, **Switchback tests** (alternating time windows), or **Geo experiments** |
| **Macro change hit 1 group/region** | **Difference-in-Differences (DiD)** (parallel trends) or **Synthetic Control** (weighted donor blend) |
| **Sharp policy/score cutoff** | **Regression Discontinuity Design (RDD)** |
| **Hidden confounder + random nudge** | **Instrumental Variables (IV)** |
| **High-dimensional observational data** | **Propensity Score / IPW** or **Double Machine Learning (DoubleML)** with cross-fitting & orthogonalization |
| **Long-term / cumulative effects** | **Holdouts** (small excluded cohorts), watch for **novelty effects** & **Winner's Curse** |
| **Subgroup differences** | Pre-specify **Heterogeneous Treatment Effects (HTE) / Uplift** + multiple-testing correction |

## 4. Directed Acyclic Graphs (DAGs) & Adjustment Traps
- **Confounder (`X → T` and `X → Y`):** **DO** control for `X` (otherwise spurious correlation!).
- **Mediator (`T → M → Y`):** **Do NOT** control for `M` when estimating the *total* effect of `T` on `Y`.
- **Collider (`T → C ← Y`):** **Never** condition on `C` (opens a fake backdoor path — Berkson's paradox!).

## 5. Skewed Outcomes & Telemetry Pitfalls
- **SRM & telemetry bugs:** Cookie churn, bot traffic, mismatched assignment/logging keys.
- **Skewed revenue / LTV:** Prefer **non-parametric / bootstrap** CIs; fit **survival analysis** for retention/churn.
