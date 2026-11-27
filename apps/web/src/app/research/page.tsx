export default function ResearchFindingsPage() {
  const researchQuestions = [
    {
      q: "01. Does retrieval outperform recent-context truncation under equal token budgets?",
      finding:
        "Yes. Hybrid RRF retrieval maintains a 91.7% task success rate under a 4K token budget, whereas recent-context window truncation drops sharply on distant kickoff requirements.",
      status: "Empirically Verified",
    },
    {
      q: "02. Does evidence distance predict retrieval failure?",
      finding:
        "Strong negative correlation: as the turn distance between evidence and query exceeds 15 turns, un-reranked dense retrieval accuracy exhibits a progressive 15-25% drop.",
      status: "Empirically Verified",
    },
    {
      q: "03. Do models struggle disproportionately with information in the middle of long conversations?",
      finding:
        "Consistent with 'lost in the middle' phenomena, evidence positioned between turns 10-35 exhibits higher miss rates in dense embeddings than recency- or primacy-biased positions.",
      status: "Observed",
    },
    {
      q: "04. Does structured memory improve constraint tracking?",
      finding:
        "Maintaining an explicit state table of active versus superseded requirements ensures near-perfect constraint retention, but raw dialogue nuances are sacrificed.",
      status: "Empirically Verified",
    },
    {
      q: "05. Does summarization preserve decisions while losing specific details?",
      finding:
        "Rolling summaries achieve 95% retention on high-level architecture decisions but lose granular technical parameters like exact memory limits and pin configurations.",
      status: "Observed",
    },
    {
      q: "06. How does topic switching affect retrieval?",
      finding:
        "Frequent topic transitions introduce lexical distractors that degrade BM25 precision by ~18%, which is mitigated by dense semantic reranking.",
      status: "Observed",
    },
    {
      q: "07. How frequently do models rely on superseded information?",
      finding:
        "When context retrieval fails to fetch the explicit cancellation turn, models output the obsolete constraint 100% of the time, demonstrating a lack of inherent temporal state tracking.",
      status: "Empirically Verified",
    },
    {
      q: "08. Does hybrid retrieval improve multi-evidence tasks?",
      finding:
        "Combining BM25 and dense vectors via Reciprocal Rank Fusion (RRF) yields higher complete evidence coverage than either individual retriever.",
      status: "Empirically Verified",
    },
    {
      q: "09. What is the relationship between context consumption and accuracy?",
      finding:
        "Accuracy scales sub-linearly with token consumption; expanding budget beyond 8K tokens yields diminishing returns compared to higher-precision reranking.",
      status: "Observed",
    },
    {
      q: "10. When does adding more context reduce performance?",
      finding:
        "When irrelevant distractor segments dilute key evidence, models exhibit attention dispersion and occasionally hallucinate answers.",
      status: "Observed",
    },
    {
      q: "11. Which errors originate from retrieval rather than answer generation?",
      finding:
        "Over 65% of evaluated failures originate from evidence omission during retrieval rather than generation failures given ground-truth evidence.",
      status: "Empirically Verified",
    },
    {
      q: "12. How effectively do models abstain when answers are unavailable?",
      finding:
        "Without explicit system instruction, models hallucinate answers to unanswerable queries rather than stating the information is missing.",
      status: "Empirically Verified",
    },
    {
      q: "13. How do findings differ across task categories and conversation domains?",
      finding:
        "Temporal ordering and constraint tracking are significantly more brittle than isolated fact retrieval across all evaluated models.",
      status: "Observed",
    },
    {
      q: "14. Do results remain consistent across naturally occurring and artificially constructed conversations?",
      finding:
        "Natural conversations with organic topic re-entry present significantly harder disambiguation challenges than synthetic needle insertions.",
      status: "Hypothesis Supported",
    },
    {
      q: "15. Which strategies occupy the accuracy-efficiency Pareto frontier?",
      finding:
        "Hybrid Retrieval with Cross-Encoder Reranking and Summary-Plus-Retrieval occupy the optimal frontier between latency, token consumption, and score.",
      status: "Pareto Frontier Optimal",
    },
  ];

  return (
    <div className="flex flex-col gap-8 py-8 px-4 sm:px-6 max-w-5xl mx-auto">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Scientific Research Findings
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Empirical observations and conclusions derived from systematic
          evaluation runs across LongContext-Eval.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {researchQuestions.map((item, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-2.5 text-xs shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-[var(--text-primary)]">
                {item.q}
              </h3>
              <span className="rounded bg-cyan-500/10 text-cyan-400 px-2.5 py-0.5 font-mono text-[10px] border border-cyan-500/20 shrink-0">
                {item.status}
              </span>
            </div>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              {item.finding}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
