# AGENTS.md — LongContext-Eval Agent & Subagent Directives

This document outlines architectural directives and engineering rules for AI agents and developers modifying LongContext-Eval.

## Core Philosophical Principles

1. **Scientific Integrity Over Optimism**:
   - Never fabricate benchmark results.
   - Never claim human review or annotation when automated validation occurred.
   - Clearly distinguish descriptive statistics from inferential claims.
   - Always report sample sizes and 95% bootstrap confidence intervals.

2. **Strict Prefix Boundary & Contamination Control**:
   - Retrieval engines must NEVER index or access conversation turns past `context_cutoff`.
   - Never randomly split individual tasks across Train/Dev/Test splits. All tasks belonging to one conversation ID must remain grouped in the same split.
   - Ground truth answers must NEVER enter model prompts or retrieval corpora.

3. **Context Budget Enforcement**:
   - Context strategies must strictly respect token budgets.
   - `full_context` experiments that exceed the budget must flag `budget_exceeded: true` rather than silently truncating messages.

4. **Visual & User Experience Polish**:
   - Scientific views must support both dark mode (`#080B10`) and clean editorial light mode.
   - Ensure tabular numbers (`font-mono`, `tnum`) for metric alignment.
   - Ensure the Conversation Memory Map and Context Laboratory are fully functional out of the box with zero required external API keys.
