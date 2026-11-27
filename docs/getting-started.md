# Getting Started with LongContext-Eval

This guide walks through setting up LongContext-Eval locally for scientific research or model benchmarking.

## 1. Setup Environment

```bash
make setup
```

## 2. Verify System

```bash
make doctor
```

## 3. Ingest Fixtures & Populate Baseline Runs

```bash
make demo
```

## 4. Run Interactive Web Observatory

```bash
make dev
```

Navigate to `http://localhost:3000`.

## 5. Evaluate a Custom Model or Strategy via CLI

```bash
.venv/bin/longcontext-eval evaluate --strategy dense_retrieval --model deterministic-eval-v1 --budget 4096
```
