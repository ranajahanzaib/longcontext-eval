export default function MethodologyPage() {
  return (
    <div className="flex flex-col gap-8 py-8 px-4 sm:px-6 max-w-4xl mx-auto">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Scientific Methodology
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Evaluation protocol, contamination controls, metric formalisms, and
          reproducible experimental design.
        </p>
      </div>

      <div className="flex flex-col gap-6 text-xs text-[var(--text-secondary)] leading-relaxed">
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            1. Grouped Splitting & Contamination Control
          </h2>
          <p>
            Standard randomized splitting frequently causes data leakage when
            multiple questions originate from the same dialogue session. In
            LongContext-Eval, tasks are strictly clustered by{" "}
            <code>conversation_id</code>. All tasks and annotations from a
            single conversation belong exclusively to either Train, Dev, or Test
            splits.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            2. Prefix-Bounded Context Isolation
          </h2>
          <p>
            Every benchmark task defines an exact <code>context_cutoff</code>{" "}
            integer index. Evaluated retrieval strategies and models only
            receive messages up to and including the cutoff turn. Future
            messages are strictly inaccessible to prevent temporal leakage and
            retroactive clue discovery.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            3. Scientific Metrics & Bootstrap Uncertainty
          </h2>
          <p>
            All reported accuracy numbers on the leaderboard include 95%
            conversation-clustered bootstrap confidence intervals computed using
            1,000 resamples over conversation clusters. Paired hypothesis
            testing uses matched task sets and empirical p-values.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            4. Responsible Privacy & Quarantine Protocol
          </h2>
          <p>
            Before conversations enter the benchmark pool, automated pattern
            scanners and pseudonymization routines strip email addresses, phone
            numbers, API keys, JWT tokens, IP addresses, and financial
            identifiers. Conversations triggering multiple privacy violations
            are permanently quarantined from public benchmark splits.
          </p>
        </section>
      </div>
    </div>
  );
}
