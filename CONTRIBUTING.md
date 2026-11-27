# Contributing to LongContext-Eval

Thank you for your interest in contributing to **LongContext-Eval**! We welcome contributions from researchers, software engineers, and data scientists across the community.

## Code of Conduct

All contributors and participants are expected to adhere to our [Code of Conduct](CODE_OF_CONDUCT.md). Please treat all members of the community with respect and courtesy.

## Core Engineering Principles

When contributing code, datasets, or evaluation tasks, adhere to our scientific directives:

1. **Scientific Integrity**: Never fabricate benchmark results. Clearly distinguish descriptive statistics from inferential claims.
2. **Prefix Boundary & Contamination Control**: Retrieval engines must never index or access conversation turns past `context_cutoff`. Grouped splitting must keep all tasks from one conversation ID in the same split.
3. **Context Budget Enforcement**: Context strategies must respect token budgets. Full-context runs that exceed limits must flag `budget_exceeded: true` rather than silently truncating messages.
4. **Reproducibility**: All experiments must be reproducible with deterministic seeds and documented manifests.

---

## Development Setup

### Prerequisites

- Python 3.11+ (Python 3.12 recommended)
- `uv` Python package manager
- Node.js 20+ and `pnpm`

### Local Environment Setup

```bash
# Clone the repository
git clone https://github.com/ranajahanzaib/longcontext-eval.git
cd longcontext-eval

# Automated setup of Python virtualenv and Node packages
make setup

# Run diagnostic check
make doctor

# Populate baseline benchmark fixtures
make demo
```

---

## Running Tests & Validation

Before submitting a Pull Request, ensure that all tests and typechecks pass:

```bash
# Run the complete Pytest suite
.venv/bin/pytest tests/

# Build and typecheck the Next.js frontend
pnpm --filter web build
```

---

## Pull Request Workflow

1. **Fork the Repository**: Create a personal fork on GitHub.
2. **Create a Feature Branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Commit Your Changes**: Follow conventional commits (e.g. `feat:`, `fix:`, `docs:`, `test:`).
4. **Push and Open a Pull Request**: Provide a clear description of the problem solved, methodology, and any empirical test results.

---

## Adding New Features

- **Adding a Benchmark Task Category**: See [docs/task-taxonomy.md](docs/task-taxonomy.md) and update `src/longcontext/shared/schemas.py`.
- **Adding a Context Strategy**: Implement the `BaseContextStrategy` interface in `src/longcontext/context_management/base.py`.
- **Adding a Model Adapter**: Implement the `BaseModelAdapter` interface in `src/longcontext/model_adapters/base.py`.

For questions, open a GitHub Discussion or submit an Issue.
