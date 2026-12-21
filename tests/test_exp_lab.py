from exp_lab import (
    cuped_adjust,
    did_estimate,
    evaluate_guardrails,
    propensity_match_att,
    sample_size_proportion,
    srm_chi_square,
)


def test_sample_size_proportion_and_mde_scaling():
    n_large_mde = sample_size_proportion(0.10, 0.02, alpha=0.05, power=0.80)
    n_small_mde = sample_size_proportion(0.10, 0.01, alpha=0.05, power=0.80)
    assert 3500 < n_large_mde < 4100
    # Halving MDE roughly quadruples required sample size
    assert 3.5 < (n_small_mde / n_large_mde) < 4.5


def test_srm_chi_square_balanced_vs_mismatched():
    ok = srm_chi_square(5010, 4990, expected_ratio=0.5)
    assert ok["srm_detected"] is False
    bad = srm_chi_square(5300, 4700, expected_ratio=0.5)
    assert bad["srm_detected"] is True


def test_cuped_adjust_reduces_variance():
    x_pre = [10.0, 20.0, 30.0, 40.0, 50.0]
    y_post = [12.0, 23.0, 31.0, 42.0, 51.0]
    y_adj, theta, red_pct = cuped_adjust(y_post, x_pre)
    assert len(y_adj) == len(y_post)
    assert 0.9 < theta < 1.1
    assert red_pct > 95.0


def test_did_and_propensity_matching():
    assert abs(did_estimate(100.0, 118.0, 90.0, 98.0) - 10.0) < 1e-9
    treated = [(0.8, 120.0), (0.5, 90.0)]
    control = [(0.82, 110.0), (0.48, 82.0), (0.10, 20.0)]
    res = propensity_match_att(treated, control)
    assert abs(res["matched_att"] - 9.0) < 1e-9
    assert res["naive_diff"] > res["matched_att"]


def test_evaluate_guardrails_decisions():
    assert evaluate_guardrails(0.02, 0.01, [], srm_detected=True) == "DEBUG_SRM"
    assert evaluate_guardrails(0.02, 0.01, ["p95_latency"]) == "HOLD_GUARDRAIL"
    assert evaluate_guardrails(0.02, 0.01, []) == "SHIP"
    assert evaluate_guardrails(0.002, 0.34, []) == "INVESTIGATE"
