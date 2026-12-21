"""Pure-Python utilities for A/B testing, CUPED, DiD, PSM, and guardrails."""

from .core import (
    cuped_adjust,
    did_estimate,
    evaluate_guardrails,
    propensity_match_att,
    sample_size_proportion,
    srm_chi_square,
)

__all__ = [
    "sample_size_proportion",
    "srm_chi_square",
    "cuped_adjust",
    "did_estimate",
    "propensity_match_att",
    "evaluate_guardrails",
]
