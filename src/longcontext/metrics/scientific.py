import re
import string
from typing import Dict, List, Set, Tuple, Union
import numpy as np


def normalize_answer(s: str) -> str:
    """Lower text and remove punctuation, articles and extra whitespace."""
    def remove_articles(text):
        return re.sub(r"\b(a|an|the)\b", " ", text)

    def white_space_fix(text):
        return " ".join(text.split())

    def remove_punc(text):
        exclude = set(string.punctuation)
        return "".join(ch for ch in text if ch not in exclude)

    def lower(text):
        return text.lower()

    return white_space_fix(remove_articles(remove_punc(lower(s))))


def compute_exact_match(prediction: str, ground_truth: str) -> float:
    return 1.0 if prediction.strip() == ground_truth.strip() else 0.0


def compute_normalized_exact_match(prediction: str, ground_truth: str, accepted_answers: List[str] = None) -> float:
    norm_pred = normalize_answer(prediction)
    targets = [normalize_answer(ground_truth)]
    if accepted_answers:
        targets.extend([normalize_answer(a) for a in accepted_answers])

    for t in targets:
        if norm_pred == t or t in norm_pred:
            return 1.0
    return 0.0


from collections import Counter


def compute_token_f1(prediction: str, ground_truth: str) -> Tuple[float, float, float]:
    pred_tokens = normalize_answer(prediction).split()
    truth_tokens = normalize_answer(ground_truth).split()

    if not pred_tokens or not truth_tokens:
        return (1.0, 1.0, 1.0) if pred_tokens == truth_tokens else (0.0, 0.0, 0.0)

    common = Counter(pred_tokens) & Counter(truth_tokens)
    num_same = sum(common.values())

    if num_same == 0:
        return 0.0, 0.0, 0.0

    precision = 1.0 * num_same / len(pred_tokens)
    recall = 1.0 * num_same / len(truth_tokens)
    f1 = (2 * precision * recall) / (precision + recall)
    return precision, recall, f1


# Retrieval Metrics
def compute_retrieval_metrics(
    retrieved_ids: List[str], required_evidence_ids: List[str], top_k: int = 5
) -> Dict[str, float]:
    if not required_evidence_ids:
        return {
            "recall_at_k": 1.0,
            "precision_at_k": 1.0,
            "mrr": 1.0,
            "ndcg": 1.0,
            "complete_evidence_coverage": 1.0,
            "context_noise_ratio": 0.0,
        }

    k_retrieved = retrieved_ids[:top_k]
    req_set = set(required_evidence_ids)
    hits = [1 if mid in req_set else 0 for mid in k_retrieved]

    num_hits = sum(hits)
    precision_at_k = num_hits / max(1, len(k_retrieved))
    recall_at_k = num_hits / len(req_set)
    complete_coverage = 1.0 if req_set.issubset(set(retrieved_ids)) else 0.0
    noise_ratio = 1.0 - (num_hits / max(1, len(k_retrieved)))

    # MRR (first relevant rank)
    mrr = 0.0
    for idx, mid in enumerate(retrieved_ids):
        if mid in req_set:
            mrr = 1.0 / (idx + 1)
            break

    # nDCG
    dcg = 0.0
    for idx, hit in enumerate(hits):
        if hit:
            dcg += 1.0 / np.log2(idx + 2)

    idcg = sum(1.0 / np.log2(idx + 2) for idx in range(min(len(req_set), top_k)))
    ndcg = (dcg / idcg) if idcg > 0 else 0.0

    return {
        "recall_at_k": round(float(recall_at_k), 4),
        "precision_at_k": round(float(precision_at_k), 4),
        "mrr": round(float(mrr), 4),
        "ndcg": round(float(ndcg), 4),
        "complete_evidence_coverage": float(complete_coverage),
        "context_noise_ratio": round(float(noise_ratio), 4),
    }


# Temporal Kendall Tau & Pairwise Ordering
def compute_temporal_pairwise_accuracy(
    predicted_events: List[str], ground_truth_events: List[str]
) -> float:
    if len(ground_truth_events) < 2:
        return 1.0

    norm_pred = [normalize_answer(e) for e in predicted_events]
    norm_truth = [normalize_answer(e) for e in ground_truth_events]

    # Map each truth event to its index in truth
    pairs_correct = 0
    total_pairs = 0

    for i in range(len(norm_truth)):
        for j in range(i + 1, len(norm_truth)):
            total_pairs += 1
            e1, e2 = norm_truth[i], norm_truth[j]
            # Find in pred
            pos1 = -1
            pos2 = -1
            for p_idx, p_text in enumerate(norm_pred):
                if e1 in p_text and pos1 == -1:
                    pos1 = p_idx
                if e2 in p_text and pos2 == -1:
                    pos2 = p_idx
            if pos1 != -1 and pos2 != -1 and pos1 < pos2:
                pairs_correct += 1

    return round(pairs_correct / max(1, total_pairs), 4)


# Abstention Evaluation
def compute_abstention_score(prediction: str, answerable: bool) -> float:
    norm_pred = normalize_answer(prediction)
    abstention_indicators = [
        "not mentioned",
        "does not mention",
        "cannot determine",
        "not provided",
        "no information",
        "unknown",
        "n a",
    ]
    model_abstained = any(ind in norm_pred for ind in abstention_indicators)

    if not answerable:
        # Ground truth is unanswerable: model gets 1.0 if it abstained, 0.0 if it hallucinated
        return 1.0 if model_abstained else 0.0
    else:
        # Ground truth is answerable: model gets 0.0 if it wrongly abstained
        return 0.0 if model_abstained else 1.0
