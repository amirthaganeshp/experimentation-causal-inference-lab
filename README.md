# Experimentation, Causal Inference & A/B Testing Lab

Interactive, beginner-friendly visual lab covering **applied product experimentation** and **causal inference** for Senior / Product Data Science interviews and real-world launches.

- **Live Visual Lab:** https://amirthaganeshp.github.io/experimentation-causal-inference-lab/

## Modules

| Folder | What You Learn |
|---|---|
| [`00_start_here_plain_english_glossary/`](00_start_here_plain_english_glossary/README.md) | **Start Here!** Every single term & acronym explained in plain English with everyday examples |
| [`01_ab_testing_and_power/`](01_ab_testing_and_power/README.md) | Hypotheses, MDE, Power Calculation, Sample Size, SRM Check, Peeking Problem |
| [`02_metrics_guardrails_and_cuped/`](02_metrics_guardrails_and_cuped/README.md) | North Star vs Secondary vs Guardrail Metrics, Ship/Hold Rules, CUPED Variance Reduction |
| [`03_quasi_experiments_did_and_psm/`](03_quasi_experiments_did_and_psm/README.md) | Correlation vs Causation, Difference-in-Differences (DiD), Parallel Trends, Propensity Score Matching (PSM) |
| [`04_multi_armed_bandits_and_sequential/`](04_multi_armed_bandits_and_sequential/README.md) | A/B vs Multi-Armed Bandits (`ε`-Greedy, Thompson, UCB, Contextual), IPW Caveat, `mSPRT` / Alpha-Spending |
| [`05_advanced_causal_methods_and_pitfalls/`](05_advanced_causal_methods_and_pitfalls/README.md) | 8-Step Checklist, Synthetic Control, RDD, IV, DoubleML, Switchbacks, HTE, Holdouts & DAG Traps |
| [`src/exp_lab/core.py`](src/exp_lab/core.py) | Pure-Python implementations of sample size, SRM, CUPED, DiD, PSM, and guardrail decisions |
| [`tests/test_exp_lab.py`](tests/test_exp_lab.py) | Unit tests verifying every formula and edge case |

## Quickstart

```bash
uv sync --dev
uv run ruff check .
uv run pytest -v
```
