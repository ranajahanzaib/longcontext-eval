from typing import Dict, List, Tuple
import numpy as np


def conversation_clustered_bootstrap_ci(
    results_by_conversation: Dict[str, List[float]],
    n_bootstrap: int = 1000,
    confidence_level: float = 0.95,
    seed: int = 42,
) -> Tuple[float, float, float]:
    """
    Computes cluster-bootstrap confidence interval (clustering by conversation_id)
    to rigorously account for correlation among multiple questions from the same conversation.
    Returns (mean, ci_lower, ci_upper).
    """
    conv_ids = list(results_by_conversation.keys())
    if not conv_ids:
        return 0.0, 0.0, 0.0

    all_scores = [score for scores in results_by_conversation.values() for score in scores]
    point_estimate = float(np.mean(all_scores)) if all_scores else 0.0

    if len(conv_ids) <= 1:
        return point_estimate, point_estimate, point_estimate

    rng = np.random.RandomState(seed)
    bootstrap_means = []

    for _ in range(n_bootstrap):
        sampled_convs = rng.choice(conv_ids, size=len(conv_ids), replace=True)
        sample_scores = []
        for cid in sampled_convs:
            sample_scores.extend(results_by_conversation[cid])
        if sample_scores:
            bootstrap_means.append(np.mean(sample_scores))

    if not bootstrap_means:
        return point_estimate, point_estimate, point_estimate

    alpha = 1.0 - confidence_level
    lower_pct = 100 * (alpha / 2.0)
    upper_pct = 100 * (1.0 - alpha / 2.0)

    ci_lower = float(np.percentile(bootstrap_means, lower_pct))
    ci_upper = float(np.percentile(bootstrap_means, upper_pct))

    return round(point_estimate, 4), round(ci_lower, 4), round(ci_upper, 4)


def paired_bootstrap_difference(
    strategy_a_results: Dict[str, float],
    strategy_b_results: Dict[str, float],
    n_bootstrap: int = 1000,
    seed: int = 42,
) -> Dict[str, float]:
    """
    Calculates paired bootstrap test between two strategies on matched task sets.
    """
    common_tasks = sorted(list(set(strategy_a_results.keys()).intersection(set(strategy_b_results.keys()))))
    if not common_tasks:
        return {"matched_tasks": 0, "diff_mean": 0.0, "p_value": 1.0}

    diffs = np.array([strategy_a_results[tid] - strategy_b_results[tid] for tid in common_tasks])
    observed_diff = float(np.mean(diffs))

    rng = np.random.RandomState(seed)
    bootstrap_diffs = []
    for _ in range(n_bootstrap):
        sample = rng.choice(diffs, size=len(diffs), replace=True)
        bootstrap_diffs.append(np.mean(sample))

    ci_lower = float(np.percentile(bootstrap_diffs, 2.5))
    ci_upper = float(np.percentile(bootstrap_diffs, 97.5))

    # Two-sided empirical p-value under null hypothesis (diff centered at 0)
    centered_diffs = diffs - observed_diff
    p_val = float(np.mean(np.abs(centered_diffs) >= np.abs(observed_diff)))

    return {
        "matched_tasks": len(common_tasks),
        "observed_difference": round(observed_diff, 4),
        "ci_lower": round(ci_lower, 4),
        "ci_upper": round(ci_upper, 4),
        "p_value": round(p_val, 4),
    }
