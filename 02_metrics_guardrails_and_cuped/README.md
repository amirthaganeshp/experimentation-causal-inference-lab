# 02 · Metric Hierarchy, Guardrails & CUPED

## 1. Metric Hierarchy (Don't Ship Blind!)

| Metric Type | Purpose | Examples |
|---|---|---|
| **Primary / North Star** | Single decision metric tied to business value | Revenue per user, Conversion Rate, 7-day Retention |
| **Secondary / Diagnostic** | Explains *why* the primary metric moved | Click-through rate, Time to checkout, Feature adoption |
| **Guardrail Metrics** | Protects user experience & system health (**must not regress!**) | p95 Latency, App Crash Rate, Unsubscribe Rate, Refund Rate |

### Typical Ship / Hold / Investigate Rule
- **Ship:** Primary metric positive & significant (`p < 0.05`) + **zero** guardrail regressions + SRM passes.
- **Hold / Rollback:** Any critical guardrail regresses significantly (even if revenue rose!).
- **Iterate / Keep Running:** Flat/neutral primary metric or underpowered sample.

## 2. CUPED (Controlled-experiment Using Pre-Experiment Data)
Invented at Microsoft, **CUPED** reduces metric variance (and therefore **required sample size**) using a **pre-experiment covariate `X`** (e.g., each user's revenue in the *2 weeks before* the test started!).

### Formula
$$Y_{\text{cuped}} = Y - \theta (X - \bar{X}), \qquad \theta = \frac{\text{Cov}(Y, X)}{\text{Var}(X)}$$

### Why It Works (Plain English)
Some users are naturally heavy buyers regardless of your button color. Subtracting their pre-experiment baseline removes that "natural user noise," making the **real treatment effect stand out sharply**!

### Variance Reduction Guarantee
$$\text{Var}(Y_{\text{cuped}}) = (1 - \rho^2)\,\text{Var}(Y)$$

- If pre/post correlation **`ρ = 0.50`** → variance drops **`25%`** (need **25% fewer users**!).
- If pre/post correlation **`ρ = 0.70`** → variance drops **`49%`** (experiment runs **~2× faster**!).
- **Golden Rule:** Covariate `X` **must** come strictly from **before** randomization (never affected by treatment!).
