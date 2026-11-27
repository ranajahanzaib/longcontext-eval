import random
from typing import Dict, List, Tuple
from longcontext.shared.schemas import BenchmarkTaskRecord


def create_grouped_splits(
    tasks: List[BenchmarkTaskRecord],
    train_ratio: float = 0.5,
    dev_ratio: float = 0.25,
    test_ratio: float = 0.25,
    seed: int = 42,
) -> Tuple[List[BenchmarkTaskRecord], List[BenchmarkTaskRecord], List[BenchmarkTaskRecord]]:
    """
    Groups tasks by conversation_id to strictly prevent evaluation leakage across splits.
    All tasks belonging to a single conversation will stay together in the same split.
    """
    # Group tasks by conversation
    conv_to_tasks: Dict[str, List[BenchmarkTaskRecord]] = {}
    for task in tasks:
        conv_to_tasks.setdefault(task.conversation_id, []).append(task)

    conv_ids = sorted(list(conv_to_tasks.keys()))
    rng = random.Random(seed)
    rng.shuffle(conv_ids)

    n_total = len(conv_ids)
    n_train = int(n_total * train_ratio)
    n_dev = int(n_total * dev_ratio)

    train_convs = set(conv_ids[:n_train])
    dev_convs = set(conv_ids[n_train : n_train + n_dev])
    test_convs = set(conv_ids[n_train + n_dev :])

    train_tasks: List[BenchmarkTaskRecord] = []
    dev_tasks: List[BenchmarkTaskRecord] = []
    test_tasks: List[BenchmarkTaskRecord] = []

    for task in tasks:
        cid = task.conversation_id
        if cid in train_convs:
            train_tasks.append(task.model_copy(update={"split": "train"}))
        elif cid in dev_convs:
            dev_tasks.append(task.model_copy(update={"split": "dev"}))
        else:
            test_tasks.append(task.model_copy(update={"split": "test"}))

    return train_tasks, dev_tasks, test_tasks
