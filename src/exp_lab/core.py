"""Core pure-Python implementations of applied experimentation and causal methods."""

from __future__ import annotations

import math
from statistics import mean


def _z_for_alpha_two_sided(alpha: float) -> float:
    lookup = {0.10: 1.6449, 0.05: 1.96, 0.01: 2.5758}
    if alpha in lookup:
        return lookup[alpha]
    raise ValueError(f"Unsupported alpha={alpha}; use one of {sorted(lookup)}")


def _z_for_power(power: float) -> float:
    lookup = {0.70: 0.5244, 0.80: 0.8416, 0.90: 1.2816, 0.95: 1.6449}
    if power in lookup:
        return lookup[power]
    raise ValueError(f"Unsupported power={power}; use one of {sorted(lookup)}")


def sample_size_proportion(
    baseline: float,
    mde_abs: float,
    alpha: float = 0.05,
    power: float = 0.80,
) -> int:
    """Return required sample size per variant for a two-proportion z-test."""
    if not (0.0 < baseline < 1.0):
        raise ValueError("baseline must be strictly between 0 and 1")
    if mde_abs <= 0.0 or baseline + mde_abs >= 1.0:
        raise ValueError("mde_abs must be positive and keep target rate below 1")
    p0 = baseline
    p1 = baseline + mde_abs
    p_bar = 0.5 * (p0 + p1)
    z_a = _z_for_alpha_two_sided(alpha)
    z_b = _z_for_power(power)
    num = (
        z_a * math.sqrt(2.0 * p_bar * (1.0 - p_bar))
        + z_b * math.sqrt(p0 * (1.0 - p0) + p1 * (1.0 - p1))
    ) ** 2
    return math.ceil(num / (mde_abs**2))


def srm_chi_square(
    control_n: int,
    treatment_n: int,
    expected_ratio: float = 0.5,
) -> dict[str, float | bool]:
    """Run a chi-square Sample Ratio Mismatch check (df=1, alert if p < 0.001)."""
    total = control_n + treatment_n
    if total <= 0:
        raise ValueError("total sample size must be positive")
    if not (0.0 < expected_ratio < 1.0):
        raise ValueError("expected_ratio must be strictly between 0 and 1")
    exp_c = total * (1.0 - expected_ratio)
    exp_t = total * expected_ratio
    chi2 = ((control_n - exp_c) ** 2) / exp_c + ((treatment_n - exp_t) ** 2) / exp_t
    p_val = math.erfc(math.sqrt(chi2 / 2.0))
    return {"chi2": chi2, "p_value": p_val, "srm_detected": p_val < 0.001}


def cuped_adjust(y: list[float], x_pre: list[float]) -> tuple[list[float], float, float]:
    """Apply CUPED adjustment and return (y_adjusted, theta, variance_reduction_pct)."""
    if len(y) != len(x_pre) or len(y) < 2:
        raise ValueError("y and x_pre must have equal length >= 2")
    y_bar = mean(y)
    x_bar = mean(x_pre)
    var_x = sum((xi - x_bar) ** 2 for xi in x_pre) / (len(x_pre) - 1)
    var_y = sum((yi - y_bar) ** 2 for yi in y) / (len(y) - 1)
    if var_x == 0.0 or var_y == 0.0:
        return list(y), 0.0, 0.0
    cov_xy = sum((yi - y_bar) * (xi - x_bar) for yi, xi in zip(y, x_pre)) / (len(y) - 1)
    theta = cov_xy / var_x
    y_adj = [yi - theta * (xi - x_bar) for yi, xi in zip(y, x_pre)]
    var_adj = sum((ya - y_bar) ** 2 for ya in y_adj) / (len(y_adj) - 1)
    reduction_pct = (1.0 - var_adj / var_y) * 100.0
    return y_adj, theta, reduction_pct


def did_estimate(
    treat_pre: float,
    treat_post: float,
    ctrl_pre: float,
    ctrl_post: float,
) -> float:
    """Compute canonical 2x2 Difference-in-Differences treatment effect."""
    return (treat_post - treat_pre) - (ctrl_post - ctrl_pre)


def propensity_match_att(
    treated: list[tuple[float, float]],
    control: list[tuple[float, float]],
) -> dict[str, float]:
    """Nearest-neighbor 1:1 matching on propensity score.

    Each tuple is (propensity_score, outcome). Returns naive diff, matched ATT, and avg gap.
    """
    if not treated or not control:
        raise ValueError("treated and control must be non-empty")
    naive_diff = mean(y for _, y in treated) - mean(y for _, y in control)
    diffs: list[float] = []
    gaps: list[float] = []
    for p_t, y_t in treated:
        best_p, best_y = min(control, key=lambda item: abs(item[0] - p_t))
        diffs.append(y_t - best_y)
        gaps.append(abs(p_t - best_p))
    return {
        "naive_diff": naive_diff,
        "matched_att": mean(diffs),
        "avg_score_gap": mean(gaps),
    }


def evaluate_guardrails(
    primary_lift: float,
    primary_p_value: float,
    guardrails_regressed: list[str],
    srm_detected: bool = False,
    alpha: float = 0.05,
) -> str:
    """Return a clear Ship / Hold / Investigate / Debug decision."""
    if srm_detected:
        return "DEBUG_SRM"
    if guardrails_regressed:
        return "HOLD_GUARDRAIL"
    if primary_lift > 0.0 and primary_p_value < alpha:
        return "SHIP"
    return "INVESTIGATE"
