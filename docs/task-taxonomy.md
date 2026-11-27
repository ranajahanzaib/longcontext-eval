# Benchmark Task Taxonomy

LongContext-Eval introduces seven primary task categories designed to probe specific context-management capabilities in multi-turn human-AI dialogue.

## 01. Fact Retrieval

Evaluates the model's ability to recall isolated factual statements made in early turns after numerous unrelated conversational exchanges.

- Metrics: Exact match, normalized EM, token F1, evidence distance.

## 02. Constraint Tracking

Evaluates whether systems preserve active constraints and discard superseded requirements.

- Distinguishes: Active constraints, superseded constraints, user preferences, rejected suggestions.

## 03. Temporal Ordering

Evaluates chronological reconstruction of events across the conversation history.

- Handles explicit calendar dates, relative dates, and rescheduled milestones.
- Metric: Pairwise ordering accuracy and Kendall's tau ($\tau$).

## 04. Entity Resolution

Evaluates the resolution of pronouns, aliases, abbreviations, and ambiguous entity references separated by intervening dialogue.

## 05. Contradiction Detection

Evaluates the model's ability to distinguish legitimate updates over time from true unresolvable contradictions.

## 06. Conversation Summarization

Evaluates the retention of atomic information units, architectural decisions, and action items.

## 07. Topic Retrieval

Evaluates whether retrieval indices can locate earlier topical segments and topic boundaries after conversational re-entry.
