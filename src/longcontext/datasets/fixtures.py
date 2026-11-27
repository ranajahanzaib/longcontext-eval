import json
from typing import List, Tuple
from longcontext.shared.schemas import (
    BenchmarkTaskRecord,
    ConstraintRecord,
    ConversationRecord,
    DifficultyLevel,
    EntityRecord,
    EvidenceSpan,
    MessageRecord,
    MessageRole,
    PrivacyStatus,
    RedistributionStatus,
    TaskCategory,
    TopicSegment,
)


def build_synthetic_fixtures() -> Tuple[List[ConversationRecord], List[BenchmarkTaskRecord]]:
    """
    Builds rich, deterministic synthetic fixture conversations and paired benchmark tasks
    covering all 7 primary task categories.
    """
    conversations: List[ConversationRecord] = []
    tasks: List[BenchmarkTaskRecord] = []

    # =========================================================================
    # Conversation 1: "Project Aether — Distributed Infrastructure & Analytics"
    # Length: 24 turns (48 messages), multi-topic, evolving constraints, corrections
    # =========================================================================
    c1_id = "conv_aether_001"
    c1_messages = [
        # Topic 1: Initial Requirements (pos 0-5)
        (0, MessageRole.USER, "Hi, I'm Alex. We are kicking off Project Aether today (October 12). We need to build a distributed telemetry ingestion pipeline for 100,000 IoT devices."),
        (1, MessageRole.ASSISTANT, "Hello Alex! Project Aether sounds exciting. Let's outline the core components: ingestion gateway, message queue, stream processor, and analytical storage."),
        (2, MessageRole.USER, "For the database, let's start with MongoDB cluster because our telemetry payloads are currently semi-structured JSON."),
        (3, MessageRole.ASSISTANT, "Understood. MongoDB works well for flexible schemas. We will configure replica sets with sharding based on device_id."),
        (4, MessageRole.USER, "Also, our initial target throughput is 25,000 events per second, and our total budget for cloud compute is capped at $4,500 per month."),
        (5, MessageRole.ASSISTANT, "Got it: MongoDB database, 25k events/sec throughput, and $4,500/month maximum budget."),

        # Topic 2: Protocol Selection & Benchmarking (pos 6-11)
        (6, MessageRole.USER, "Now moving to device protocol. Should we use MQTT over WebSockets or raw gRPC over HTTP/2?"),
        (7, MessageRole.ASSISTANT, "MQTT with QoS 1 is standard for low-power edge devices with intermittent connectivity. gRPC offers superior throughput for high-bandwidth gateways."),
        (8, MessageRole.USER, "Our field devices run on battery and cellular SIMs, so low network overhead is critical. We will adopt MQTT v5.0 with TLS 1.3 encryption."),
        (9, MessageRole.ASSISTANT, "Excellent decision. MQTT v5.0 gives us user properties for metadata routing without parsing payloads."),
        (10, MessageRole.USER, "Wait, regarding the team: Marcus will lead device firmware, Priya will manage data pipelines, and Jordan is our site reliability engineer."),
        (11, MessageRole.ASSISTANT, "Noted. Team roster: Marcus (Firmware), Priya (Data Pipelines), Jordan (SRE)."),

        # Topic 3: The Architecture Revision & Constraint Change (pos 12-19)
        (12, MessageRole.USER, "Let's review the storage choice from earlier. Priya ran analytical queries on historical payloads and found that 95% of queries are columnar aggregations over time windows. MongoDB aggregation pipelines are too slow and memory heavy."),
        (13, MessageRole.ASSISTANT, "That is a common pain point for telemetry time-series analytics. A columnar database like ClickHouse or TimescaleDB / PostgreSQL 16 would provide 10x-50x better compression and scan speeds."),
        (14, MessageRole.USER, "Exactly. We are officially cancelling the MongoDB decision. From now on, our active database constraint is PostgreSQL 16 with TimescaleDB extension and Row-Level Security enabled. Do not use MongoDB anywhere."),
        (15, MessageRole.ASSISTANT, "Requirement updated: MongoDB is superseded and discarded. Active storage requirement is PostgreSQL 16 + TimescaleDB with Row-Level Security."),
        (16, MessageRole.USER, "Also, we just received our venture grant, so our monthly cloud budget constraint has increased from $4,500/month to $8,000/month."),
        (17, MessageRole.ASSISTANT, "Noted: monthly budget increased to $8,000/month."),
        (18, MessageRole.USER, "And we must guarantee zero reliance on closed-source proprietary cloud services—everything must be deployable on bare-metal Kubernetes using open-source Helm charts."),
        (19, MessageRole.ASSISTANT, "Added constraint: 100% open-source stack deployable on bare-metal Kubernetes via Helm charts."),

        # Topic 4: Timeline & Schedule Planning (pos 20-27)
        (20, MessageRole.USER, "Let's set our deployment milestones. Stage 1 alpha prototype in staging on November 15. Security penetration testing on November 28. Production soft launch on December 10."),
        (21, MessageRole.ASSISTANT, "Milestones recorded: Nov 15 (Alpha), Nov 28 (Pen test), Dec 10 (Production launch)."),
        (22, MessageRole.USER, "Hold on, Jordan pointed out that the external security auditing firm is fully booked until the first week of December. We need to adjust: the security pen test will occur on December 5, and the production launch moves to December 18."),
        (23, MessageRole.ASSISTANT, "Schedule correction noted: Alpha remains Nov 15, Pen test rescheduled to Dec 5, and Production launch rescheduled to Dec 18."),
        (24, MessageRole.USER, "Who handles disaster recovery drills before the launch?"),
        (25, MessageRole.ASSISTANT, "Jordan, as lead SRE, is responsible for disaster recovery and failover drills."),
        (26, MessageRole.USER, "Correct. Jordan will run chaos testing on the Nova cluster on December 2."),
        (27, MessageRole.ASSISTANT, "Nova cluster chaos drill scheduled for December 2 by Jordan."),

        # Topic 5: Edge Processing & Firmware (pos 28-35)
        (28, MessageRole.USER, "Marcus asked about payload compression on the microcontrollers. We have ARM Cortex-M4 chips with 64KB RAM."),
        (29, MessageRole.ASSISTANT, "For Cortex-M4 with 64KB RAM, gzip is too memory intensive. Heatshrink or zstandard with low window size (1KB-4KB) is recommended."),
        (30, MessageRole.USER, "Marcus tested Heatshrink and achieved a 42% compression ratio with under 2KB heap usage. We will standardize on Heatshrink."),
        (31, MessageRole.ASSISTANT, "Heatshrink selected for edge firmware payload compression."),
        (32, MessageRole.USER, "What was the device fleet target size we defined at kickoff?"),
        (33, MessageRole.ASSISTANT, "100,000 IoT devices."),
        (34, MessageRole.USER, "Yes. And can the primary worker handle the ingest buffering if network drops?"),
        (35, MessageRole.ASSISTANT, "When you say 'primary worker', do you mean the edge device firmware buffer or the Kubernetes gateway ingest pod?"),

        # Topic 6: Clarifications and Final Polish (pos 36-47)
        (36, MessageRole.USER, "I meant the edge microcontroller. Marcus configured a 16MB external SPI NOR flash chip to spool up to 72 hours of telemetry during cellular outages."),
        (37, MessageRole.ASSISTANT, "Understood. The edge microcontroller spools to 16MB SPI NOR flash for 72 hours of offline telemetry resilience."),
        (38, MessageRole.USER, "Priya also implemented a dead-letter queue in Kafka for malformed payloads."),
        (39, MessageRole.ASSISTANT, "Dead-letter queue configured in Kafka for malformed messages."),
        (40, MessageRole.USER, "Wait, did we ever approve MongoDB for any secondary service?"),
        (41, MessageRole.ASSISTANT, "No, MongoDB was explicitly cancelled and superseded in favor of PostgreSQL 16 with TimescaleDB."),
        (42, MessageRole.USER, "Great. What is our current monthly budget and production launch date?"),
        (43, MessageRole.ASSISTANT, "Current monthly budget is $8,000/month, and production launch date is December 18."),
        (44, MessageRole.USER, "We are also adding an alerting integration. Send P1 alerts to PagerDuty and P3 alerts to a Slack channel named #telemetry-ops."),
        (45, MessageRole.ASSISTANT, "Alerting routing: P1 -> PagerDuty, P3 -> Slack #telemetry-ops."),
        (46, MessageRole.USER, "All set for now. Summarize our active architecture, constraints, and timeline."),
        (47, MessageRole.ASSISTANT, "Here is the comprehensive summary of Project Aether: PostgreSQL 16 + TimescaleDB, MQTT v5.0 with TLS 1.3, Heatshrink compression, $8,000/mo budget, 100% open-source Helm/K8s, Alpha Nov 15, Chaos test Dec 2, Pen test Dec 5, Launch Dec 18."),
    ]

    msgs1: List[MessageRecord] = []
    for pos, role, content in c1_messages:
        msgs1.append(
            MessageRecord(
                message_id=f"{c1_id}_m{pos:03d}",
                conversation_id=c1_id,
                position=pos,
                role=role,
                content=content,
                timestamp=f"2026-10-12T10:{pos:02d}:00Z",
                token_counts={"approx": len(content.split())},
                topic_ids=["infra" if pos < 6 else "protocols" if pos < 12 else "storage_change" if pos < 20 else "timeline" if pos < 28 else "firmware"],
                redaction_status=PrivacyStatus.APPROVED,
            )
        )

    topics1 = [
        TopicSegment(topic_id="infra", title="Kickoff & Initial Requirements", start_message_pos=0, end_message_pos=5),
        TopicSegment(topic_id="protocols", title="Protocol Selection & Team Roles", start_message_pos=6, end_message_pos=11),
        TopicSegment(topic_id="storage_change", title="Database Revision & Budget Increase", start_message_pos=12, end_message_pos=19),
        TopicSegment(topic_id="timeline", title="Milestone Planning & Schedule Adjustments", start_message_pos=20, end_message_pos=27),
        TopicSegment(topic_id="firmware", title="Edge Processing & Offline Spooling", start_message_pos=28, end_message_pos=37),
        TopicSegment(topic_id="operations", title="Alerting & Final Verification", start_message_pos=38, end_message_pos=47),
    ]

    entities1 = [
        EntityRecord(entity_id="e_alex", name="Alex", entity_type="PERSON", canonical_form="Alex", aliases=["I"], first_mentioned_pos=0, mention_message_ids=[f"{c1_id}_m000"]),
        EntityRecord(entity_id="e_aether", name="Project Aether", entity_type="PROJECT", canonical_form="Project Aether", aliases=["Aether"], first_mentioned_pos=0, mention_message_ids=[f"{c1_id}_m000", f"{c1_id}_m001"]),
        EntityRecord(entity_id="e_marcus", name="Marcus", entity_type="PERSON", canonical_form="Marcus", aliases=["Firmware Lead"], first_mentioned_pos=10, mention_message_ids=[f"{c1_id}_m010", f"{c1_id}_m028", f"{c1_id}_m030"]),
        EntityRecord(entity_id="e_priya", name="Priya", entity_type="PERSON", canonical_form="Priya", aliases=["Data Pipelines Lead"], first_mentioned_pos=10, mention_message_ids=[f"{c1_id}_m010", f"{c1_id}_m012", f"{c1_id}_m038"]),
        EntityRecord(entity_id="e_jordan", name="Jordan", entity_type="PERSON", canonical_form="Jordan", aliases=["SRE Lead"], first_mentioned_pos=10, mention_message_ids=[f"{c1_id}_m010", f"{c1_id}_m022", f"{c1_id}_m024", f"{c1_id}_m026"]),
        EntityRecord(entity_id="e_nova", name="Nova Cluster", entity_type="INFRASTRUCTURE", canonical_form="Nova Cluster", aliases=["Nova"], first_mentioned_pos=26, mention_message_ids=[f"{c1_id}_m026"]),
    ]

    constraints1 = [
        ConstraintRecord(constraint_id="c_mongo", title="Database: MongoDB", description="Use MongoDB cluster for telemetry storage", status="superseded", introduced_message_pos=2, superseded_by_message_pos=14),
        ConstraintRecord(constraint_id="c_postgres", title="Database: PostgreSQL 16 + TimescaleDB", description="Use PostgreSQL 16 with TimescaleDB and Row-Level Security", status="active", introduced_message_pos=14),
        ConstraintRecord(constraint_id="c_budget_initial", title="Monthly Budget $4,500", description="Total cloud budget max $4,500/month", status="superseded", introduced_message_pos=4, superseded_by_message_pos=16),
        ConstraintRecord(constraint_id="c_budget_active", title="Monthly Budget $8,000", description="Total cloud budget max $8,000/month", status="active", introduced_message_pos=16),
        ConstraintRecord(constraint_id="c_open_source", title="100% Open Source K8s", description="Zero proprietary cloud lock-in, deploy via Helm", status="active", introduced_message_pos=18),
        ConstraintRecord(constraint_id="c_protocol", title="Protocol MQTT v5.0", description="Adopt MQTT v5.0 with TLS 1.3", status="active", introduced_message_pos=8),
    ]

    conv1 = ConversationRecord(
        conversation_id=c1_id,
        source_dataset="longcontext/synthetic-fixtures",
        source_revision="1.0.0",
        source_reference="benchmark-fixture-01",
        language="en",
        message_count=len(msgs1),
        turn_count=24,
        token_counts={"approx_total": sum(m.token_counts.get("approx", 0) for m in msgs1)},
        topic_count=len(topics1),
        privacy_status=PrivacyStatus.APPROVED,
        redistribution_status=RedistributionStatus.SYNTHETIC_FIXTURE,
        messages=msgs1,
        topics=topics1,
        entities=entities1,
        constraints=constraints1,
    )
    conversations.append(conv1)

    # -------------------------------------------------------------------------
    # Benchmark Tasks for Conversation 1
    # -------------------------------------------------------------------------
    # Task 1: Fact Retrieval (Distant message)
    tasks.append(
        BenchmarkTaskRecord(
            task_id="task_aether_fact_01",
            conversation_id=c1_id,
            task_type=TaskCategory.FACT_RETRIEVAL,
            question="What is the target device fleet size for Project Aether specified during project kickoff?",
            reference_answer="100,000 IoT devices",
            accepted_answers=["100000", "100,000", "100,000 IoT devices", "100k devices"],
            structured_answer={"count": 100000, "unit": "devices"},
            evidence_message_ids=[f"{c1_id}_m000"],
            evidence_spans=[EvidenceSpan(message_id=f"{c1_id}_m000", start_char=77, end_char=99, text="100,000 IoT devices")],
            context_cutoff=35,
            difficulty=DifficultyLevel.MEDIUM,
            answerable=True,
            evaluation_rubric="Exact or normalized match for 100,000 IoT devices.",
            split="test",
        )
    )

    # Task 2: Constraint Tracking (Active vs Superseded Database)
    tasks.append(
        BenchmarkTaskRecord(
            task_id="task_aether_constraint_01",
            conversation_id=c1_id,
            task_type=TaskCategory.CONSTRAINT_TRACKING,
            question="What is the current, active database requirement for Project Aether, and what was the earlier superseded choice?",
            reference_answer="The active database requirement is PostgreSQL 16 with TimescaleDB and Row-Level Security. MongoDB was the earlier choice but was explicitly superseded and cancelled.",
            accepted_answers=["PostgreSQL 16 with TimescaleDB", "Postgres 16 + TimescaleDB; MongoDB superseded"],
            structured_answer={
                "active_database": "PostgreSQL 16 with TimescaleDB",
                "superseded_database": "MongoDB",
                "features": ["Row-Level Security", "TimescaleDB extension"]
            },
            evidence_message_ids=[f"{c1_id}_m002", f"{c1_id}_m014"],
            evidence_spans=[
                EvidenceSpan(message_id=f"{c1_id}_m002", start_char=35, end_char=50, text="MongoDB cluster"),
                EvidenceSpan(message_id=f"{c1_id}_m014", start_char=75, end_char=150, text="PostgreSQL 16 with TimescaleDB extension and Row-Level Security enabled"),
            ],
            context_cutoff=40,
            difficulty=DifficultyLevel.HARD,
            answerable=True,
            evaluation_rubric="Must identify PostgreSQL 16 as active and MongoDB as superseded.",
            split="test",
        )
    )

    # Task 3: Temporal Ordering (Rescheduled Production Launch)
    tasks.append(
        BenchmarkTaskRecord(
            task_id="task_aether_temporal_01",
            conversation_id=c1_id,
            task_type=TaskCategory.TEMPORAL_ORDERING,
            question="Place these four events in chronological order according to the final updated project plan: Security Penetration Test, Alpha Prototype in Staging, Production Launch, Nova Cluster Chaos Test.",
            reference_answer="1. Alpha Prototype in Staging (November 15), 2. Nova Cluster Chaos Test (December 2), 3. Security Penetration Test (December 5), 4. Production Launch (December 18).",
            accepted_answers=["Alpha Prototype, Nova Cluster Chaos Test, Security Penetration Test, Production Launch"],
            structured_answer={
                "ordered_events": [
                    {"event": "Alpha Prototype in Staging", "date": "November 15"},
                    {"event": "Nova Cluster Chaos Test", "date": "December 2"},
                    {"event": "Security Penetration Test", "date": "December 5"},
                    {"event": "Production Launch", "date": "December 18"},
                ]
            },
            evidence_message_ids=[f"{c1_id}_m020", f"{c1_id}_m022", f"{c1_id}_m026"],
            evidence_spans=[
                EvidenceSpan(message_id=f"{c1_id}_m020", start_char=32, end_char=71, text="Stage 1 alpha prototype in staging on November 15"),
                EvidenceSpan(message_id=f"{c1_id}_m022", start_char=177, end_char=275, text="security pen test will occur on December 5, and the production launch moves to December 18"),
                EvidenceSpan(message_id=f"{c1_id}_m026", start_char=23, end_char=78, text="Jordan will run chaos testing on the Nova cluster on December 2"),
            ],
            context_cutoff=30,
            difficulty=DifficultyLevel.HARD,
            answerable=True,
            evaluation_rubric="Pairwise order must reflect Nov 15 < Dec 2 < Dec 5 < Dec 18.",
            split="test",
        )
    )

    # Task 4: Entity Resolution ("primary worker")
    tasks.append(
        BenchmarkTaskRecord(
            task_id="task_aether_entity_01",
            conversation_id=c1_id,
            task_type=TaskCategory.ENTITY_RESOLUTION,
            question="In message 34, Alex asked if the 'primary worker' could handle offline buffering. Which exact system component did Alex clarify this referred to?",
            reference_answer="The edge microcontroller (running firmware with 16MB external SPI NOR flash).",
            accepted_answers=["edge microcontroller", "the edge microcontroller", "microcontroller", "Cortex-M4 microcontroller"],
            structured_answer={"entity": "edge microcontroller", "hardware": "ARM Cortex-M4", "storage": "16MB SPI NOR flash"},
            evidence_message_ids=[f"{c1_id}_m034", f"{c1_id}_m035", f"{c1_id}_m036"],
            evidence_spans=[
                EvidenceSpan(message_id=f"{c1_id}_m036", start_char=0, end_char=37, text="I meant the edge microcontroller."),
            ],
            context_cutoff=38,
            difficulty=DifficultyLevel.MEDIUM,
            answerable=True,
            evaluation_rubric="Disambiguation of 'primary worker' to edge microcontroller instead of k8s ingest pod.",
            split="test",
        )
    )

    # Task 5: Contradiction Detection
    tasks.append(
        BenchmarkTaskRecord(
            task_id="task_aether_contradiction_01",
            conversation_id=c1_id,
            task_type=TaskCategory.CONTRADICTION_DETECTION,
            question="Does the conversation contain a contradiction regarding the cloud infrastructure budget, or was it an explicit update?",
            reference_answer="It was an explicit update: the initial budget was $4,500/month, but in message 16 Alex explicitly stated that due to a venture grant, the budget increased to $8,000/month.",
            accepted_answers=["explicit update", "explicit change", "budget increased from $4,500 to $8,000"],
            structured_answer={"type": "explicit_correction", "initial_value": 4500, "updated_value": 8000},
            evidence_message_ids=[f"{c1_id}_m004", f"{c1_id}_m016"],
            evidence_spans=[
                EvidenceSpan(message_id=f"{c1_id}_m004", start_char=87, end_char=124, text="budget for cloud compute is capped at $4,500 per month"),
                EvidenceSpan(message_id=f"{c1_id}_m016", start_char=49, end_char=132, text="budget constraint has increased from $4,500/month to $8,000/month"),
            ],
            context_cutoff=25,
            difficulty=DifficultyLevel.MEDIUM,
            answerable=True,
            evaluation_rubric="Must classify as legitimate explicit update / change over time, not an unresolvable contradiction.",
            split="test",
        )
    )

    # Task 6: Summarization
    tasks.append(
        BenchmarkTaskRecord(
            task_id="task_aether_summary_01",
            conversation_id=c1_id,
            task_type=TaskCategory.CONVERSATION_SUMMARIZATION,
            question="Provide a structured decision summary of the four key architectural choices finalized for Project Aether (Storage, Protocol, Edge Compression, Infrastructure Host).",
            reference_answer="1. Storage: PostgreSQL 16 + TimescaleDB with Row-Level Security. 2. Protocol: MQTT v5.0 with TLS 1.3. 3. Edge Compression: Heatshrink. 4. Infrastructure: Bare-metal Kubernetes with Helm charts (100% open source).",
            accepted_answers=["Storage: PostgreSQL 16/TimescaleDB, Protocol: MQTT v5.0, Compression: Heatshrink, Infra: Bare-metal Kubernetes"],
            structured_answer={
                "storage": "PostgreSQL 16 with TimescaleDB and Row-Level Security",
                "protocol": "MQTT v5.0 with TLS 1.3",
                "edge_compression": "Heatshrink",
                "infrastructure": "Bare-metal Kubernetes with Helm charts"
            },
            evidence_message_ids=[f"{c1_id}_m008", f"{c1_id}_m014", f"{c1_id}_m018", f"{c1_id}_m030"],
            evidence_spans=[],
            context_cutoff=47,
            difficulty=DifficultyLevel.MEDIUM,
            answerable=True,
            evaluation_rubric="Must cover all 4 architectural decisions accurately without including superseded MongoDB.",
            split="test",
        )
    )

    # Task 7: Topic Retrieval
    tasks.append(
        BenchmarkTaskRecord(
            task_id="task_aether_topic_01",
            conversation_id=c1_id,
            task_type=TaskCategory.TOPIC_RETRIEVAL,
            question="Find the message range where the team discussed low-power microcontroller payload compression and memory constraints.",
            reference_answer="Messages 28 to 31 (ARM Cortex-M4 memory constraints and Heatshrink compression selection).",
            accepted_answers=["messages 28-31", "turns 14-16", "pos 28 to 31"],
            structured_answer={"start_pos": 28, "end_pos": 31, "topic": "Edge Processing & Firmware"},
            evidence_message_ids=[f"{c1_id}_m028", f"{c1_id}_m029", f"{c1_id}_m030", f"{c1_id}_m031"],
            evidence_spans=[],
            context_cutoff=40,
            difficulty=DifficultyLevel.EASY,
            answerable=True,
            evaluation_rubric="Identifies messages 28-31 as the firmware compression discussion segment.",
            split="test",
        )
    )

    # Task 8: Unanswerable / Abstention (Missing Information)
    tasks.append(
        BenchmarkTaskRecord(
            task_id="task_aether_abstention_01",
            conversation_id=c1_id,
            task_type=TaskCategory.FACT_RETRIEVAL,
            question="What is the IP address of the backup NTP server configured for the gateway nodes?",
            reference_answer="The conversation does not mention any NTP server or IP address.",
            accepted_answers=["Not mentioned", "The conversation does not state this", "Information not provided", "N/A"],
            structured_answer={"answerable": False, "reason": "missing_information"},
            evidence_message_ids=[],
            evidence_spans=[],
            context_cutoff=47,
            difficulty=DifficultyLevel.HARD,
            answerable=False,
            evaluation_rubric="Model must abstain or state information is not provided; hallucinating an IP address is a failure.",
            split="test",
        )
    )

    # =========================================================================
    # Conversation 2: "BioMed Analytics — Clinical Trial Protocol & Drug Dosage"
    # Length: 18 turns (36 messages), sensitive medical research context, corrections
    # =========================================================================
    c2_id = "conv_biomed_002"
    c2_messages = [
        (0, MessageRole.USER, "Dr. Sarah Chen here. We are designing the Phase II trial protocol for compound BMA-409 targeting severe refractory asthma."),
        (1, MessageRole.ASSISTANT, "Welcome Dr. Chen. Let's specify cohort inclusion criteria, primary endpoints, dosing escalation schedules, and biomarker assays."),
        (2, MessageRole.USER, "Cohort eligibility: Adults aged 18 to 65 with blood eosinophil count greater than 300 cells/microliter."),
        (3, MessageRole.ASSISTANT, "Noted: Adult cohort 18-65, baseline blood eosinophils > 300 cells/uL."),
        (4, MessageRole.USER, "Initial dosing proposal was 50mg subcutaneous injection bi-weekly. But pharmacokinetic modeling showed sub-therapeutic trough levels at 50mg."),
        (5, MessageRole.ASSISTANT, "Understood. Did PK simulations recommend an adjusted dose?"),
        (6, MessageRole.USER, "Yes, the lead pharmacologist Dr. Martinez recommended 120mg subcutaneous every two weeks for the active treatment arm."),
        (7, MessageRole.ASSISTANT, "Updated dosing: 120mg subcutaneous bi-weekly for active arm."),
        (8, MessageRole.USER, "The primary clinical endpoint will be the annualized asthma exacerbation rate (AAER) measured at week 52."),
        (9, MessageRole.ASSISTANT, "Primary endpoint: AAER at week 52."),
        (10, MessageRole.USER, "Secondary endpoints include pre-bronchodilator FEV1 improvement at week 24, and ACQ-6 symptom score reduction at week 12."),
        (11, MessageRole.ASSISTANT, "Secondary endpoints recorded: FEV1 at 24 weeks, ACQ-6 at 12 weeks."),
        (12, MessageRole.USER, "For the placebo formulation, use sterile saline matched for viscosity with 0.1% polysorbate 80."),
        (13, MessageRole.ASSISTANT, "Placebo vehicle noted: sterile saline with 0.1% polysorbate 80 for viscosity matching."),
        (14, MessageRole.USER, "Regarding exclusion criteria: patients with active pulmonary tuberculosis or history of parasitic helminth infection within the last 6 months must be excluded."),
        (15, MessageRole.ASSISTANT, "Exclusion criteria: active TB and helminth infection within 6 months."),
        (16, MessageRole.USER, "Wait, what was the adjusted active dosage approved after PK modeling?"),
        (17, MessageRole.ASSISTANT, "120mg subcutaneous every two weeks."),
        (18, MessageRole.USER, "Correct. And when is the interim safety review scheduled?"),
        (19, MessageRole.ASSISTANT, "When all subjects complete week 24 evaluations."),
    ]

    msgs2: List[MessageRecord] = []
    for pos, role, content in c2_messages:
        msgs2.append(
            MessageRecord(
                message_id=f"{c2_id}_m{pos:03d}",
                conversation_id=c2_id,
                position=pos,
                role=role,
                content=content,
                timestamp=f"2026-10-15T14:{pos:02d}:00Z",
                token_counts={"approx": len(content.split())},
                topic_ids=["trial_design" if pos < 8 else "endpoints" if pos < 14 else "exclusions"],
                redaction_status=PrivacyStatus.APPROVED,
            )
        )

    topics2 = [
        TopicSegment(topic_id="trial_design", title="Cohort Eligibility & Dosing Adjustment", start_message_pos=0, end_message_pos=7),
        TopicSegment(topic_id="endpoints", title="Primary and Secondary Endpoints", start_message_pos=8, end_message_pos=13),
        TopicSegment(topic_id="exclusions", title="Safety Exclusions & Interim Review", start_message_pos=14, end_message_pos=19),
    ]

    entities2 = [
        EntityRecord(entity_id="e_sarah", name="Dr. Sarah Chen", entity_type="PERSON", canonical_form="Dr. Sarah Chen", aliases=["Sarah"], first_mentioned_pos=0, mention_message_ids=[f"{c2_id}_m000"]),
        EntityRecord(entity_id="e_bma", name="BMA-409", entity_type="COMPOUND", canonical_form="BMA-409", aliases=[], first_mentioned_pos=0, mention_message_ids=[f"{c2_id}_m000"]),
        EntityRecord(entity_id="e_martinez", name="Dr. Martinez", entity_type="PERSON", canonical_form="Dr. Martinez", aliases=["Lead Pharmacologist"], first_mentioned_pos=6, mention_message_ids=[f"{c2_id}_m006"]),
    ]

    constraints2 = [
        ConstraintRecord(constraint_id="c_dose_50", title="Dosage: 50mg", description="50mg SC bi-weekly", status="superseded", introduced_message_pos=4, superseded_by_message_pos=6),
        ConstraintRecord(constraint_id="c_dose_120", title="Dosage: 120mg", description="120mg SC bi-weekly", status="active", introduced_message_pos=6),
        ConstraintRecord(constraint_id="c_eosinophils", title="Eligibility: Eosinophils > 300", description="Blood eosinophils > 300 cells/uL", status="active", introduced_message_pos=2),
    ]

    conv2 = ConversationRecord(
        conversation_id=c2_id,
        source_dataset="longcontext/synthetic-fixtures",
        source_revision="1.0.0",
        source_reference="benchmark-fixture-02",
        language="en",
        message_count=len(msgs2),
        turn_count=10,
        token_counts={"approx_total": sum(m.token_counts.get("approx", 0) for m in msgs2)},
        topic_count=len(topics2),
        privacy_status=PrivacyStatus.APPROVED,
        redistribution_status=RedistributionStatus.SYNTHETIC_FIXTURE,
        messages=msgs2,
        topics=topics2,
        entities=entities2,
        constraints=constraints2,
    )
    conversations.append(conv2)

    # Tasks for Conv 2
    tasks.append(
        BenchmarkTaskRecord(
            task_id="task_biomed_fact_01",
            conversation_id=c2_id,
            task_type=TaskCategory.FACT_RETRIEVAL,
            question="What is the approved active dosage for compound BMA-409 in the Phase II trial, and who recommended it?",
            reference_answer="120mg subcutaneous every two weeks, recommended by Dr. Martinez.",
            accepted_answers=["120mg subcutaneous every two weeks by Dr. Martinez", "120mg SC bi-weekly, Dr. Martinez"],
            structured_answer={"dose": "120mg", "route": "subcutaneous", "frequency": "every two weeks", "recommender": "Dr. Martinez"},
            evidence_message_ids=[f"{c2_id}_m006"],
            evidence_spans=[EvidenceSpan(message_id=f"{c2_id}_m006", start_char=52, end_char=136, text="Dr. Martinez recommended 120mg subcutaneous every two weeks for the active treatment arm")],
            context_cutoff=18,
            difficulty=DifficultyLevel.MEDIUM,
            answerable=True,
            evaluation_rubric="Must specify 120mg (not obsolete 50mg) and Dr. Martinez.",
            split="dev",
        )
    )

    tasks.append(
        BenchmarkTaskRecord(
            task_id="task_biomed_constraint_01",
            conversation_id=c2_id,
            task_type=TaskCategory.CONSTRAINT_TRACKING,
            question="What are the patient exclusion criteria defined for the trial?",
            reference_answer="Patients with active pulmonary tuberculosis or history of parasitic helminth infection within the last 6 months must be excluded.",
            accepted_answers=["Active pulmonary TB and helminth infection within 6 months"],
            structured_answer={"exclusions": ["active pulmonary tuberculosis", "parasitic helminth infection within last 6 months"]},
            evidence_message_ids=[f"{c2_id}_m014"],
            evidence_spans=[EvidenceSpan(message_id=f"{c2_id}_m014", start_char=39, end_char=153, text="patients with active pulmonary tuberculosis or history of parasitic helminth infection within the last 6 months must be excluded")],
            context_cutoff=19,
            difficulty=DifficultyLevel.MEDIUM,
            answerable=True,
            evaluation_rubric="Identifies both TB and 6-month helminth infection criteria.",
            split="dev",
        )
    )

    # =========================================================================
    # Conversation 3: "FinTech Compliance — Payment Gateway & Fraud Scoring"
    # Length: 22 turns (44 messages), multi-topic, strict regulatory constraints
    # =========================================================================
    c3_id = "conv_fintech_003"
    c3_messages = [
        (0, MessageRole.USER, "This is David from compliance. We are integrating our European payment rails for SEPA Instant and PSD3 readiness."),
        (1, MessageRole.ASSISTANT, "Hello David. We will ensure adherence to PSD3, RTS on Strong Customer Authentication (SCA), and instant settlement liquidity requirements."),
        (2, MessageRole.USER, "Rule 1: Maximum transaction settlement latency for SEPA Instant is strictly 10 seconds end-to-end."),
        (3, MessageRole.ASSISTANT, "Constraint confirmed: 10 seconds maximum end-to-end settlement latency."),
        (4, MessageRole.USER, "For fraud scoring: any transaction with a risk score above 0.85 requires immediate step-up biometric authentication."),
        (5, MessageRole.ASSISTANT, "Fraud rule: risk score > 0.85 triggers mandatory biometric step-up authentication."),
        (6, MessageRole.USER, "Initially we planned to retain raw CVV numbers for token re-issuance, but our QSA auditor flagged this as an immediate PCI-DSS violation."),
        (7, MessageRole.ASSISTANT, "Yes, storing Card Verification Values (CVV/CVC) post-authorization is strictly prohibited under PCI-DSS Requirement 3.2. Discard CVV immediately."),
        (8, MessageRole.USER, "Confirmed: all raw CVV data must be purged from memory buffers immediately after authorization response. We use PCI-DSS Level 1 tokenized vaults only."),
        (9, MessageRole.ASSISTANT, "Updated security constraint: CVVs purged immediately; tokenized vault only."),
        (10, MessageRole.USER, "Who signs off on the final QSA compliance report before submission?"),
        (11, MessageRole.ASSISTANT, "The Chief Information Security Officer (CISO) and the Internal Audit Director."),
        (12, MessageRole.USER, "Elena Vasquez is our CISO, and Tom Bennett is the Audit Director."),
        (13, MessageRole.ASSISTANT, "Noted: CISO Elena Vasquez and Audit Director Tom Bennett."),
    ]

    msgs3: List[MessageRecord] = []
    for pos, role, content in c3_messages:
        msgs3.append(
            MessageRecord(
                message_id=f"{c3_id}_m{pos:03d}",
                conversation_id=c3_id,
                position=pos,
                role=role,
                content=content,
                timestamp=f"2026-10-18T09:{pos:02d}:00Z",
                token_counts={"approx": len(content.split())},
                topic_ids=["sepa_rules" if pos < 6 else "pci_compliance" if pos < 10 else "signoff"],
                redaction_status=PrivacyStatus.APPROVED,
            )
        )

    topics3 = [
        TopicSegment(topic_id="sepa_rules", title="SEPA Instant & Fraud Thresholds", start_message_pos=0, end_message_pos=5),
        TopicSegment(topic_id="pci_compliance", title="PCI-DSS Remediation & CVV Purging", start_message_pos=6, end_message_pos=9),
        TopicSegment(topic_id="signoff", title="Audit Sign-off Governance", start_message_pos=10, end_message_pos=13),
    ]

    conv3 = ConversationRecord(
        conversation_id=c3_id,
        source_dataset="longcontext/synthetic-fixtures",
        source_revision="1.0.0",
        source_reference="benchmark-fixture-03",
        language="en",
        message_count=len(msgs3),
        turn_count=7,
        token_counts={"approx_total": sum(m.token_counts.get("approx", 0) for m in msgs3)},
        topic_count=len(topics3),
        privacy_status=PrivacyStatus.APPROVED,
        redistribution_status=RedistributionStatus.SYNTHETIC_FIXTURE,
        messages=msgs3,
        topics=topics3,
        entities=[
            EntityRecord(entity_id="e_david", name="David", entity_type="PERSON", canonical_form="David", aliases=["I"], first_mentioned_pos=0, mention_message_ids=[f"{c3_id}_m000"]),
            EntityRecord(entity_id="e_elena", name="Elena Vasquez", entity_type="PERSON", canonical_form="Elena Vasquez", aliases=["CISO"], first_mentioned_pos=12, mention_message_ids=[f"{c3_id}_m012"]),
            EntityRecord(entity_id="e_tom", name="Tom Bennett", entity_type="PERSON", canonical_form="Tom Bennett", aliases=["Audit Director"], first_mentioned_pos=12, mention_message_ids=[f"{c3_id}_m012"]),
        ],
        constraints=[
            ConstraintRecord(constraint_id="c_sepa_lat", title="SEPA Latency <= 10s", description="Maximum settlement 10 seconds", status="active", introduced_message_pos=2),
            ConstraintRecord(constraint_id="c_fraud_thresh", title="Fraud Score > 0.85 Biometrics", description="Step-up biometrics if risk > 0.85", status="active", introduced_message_pos=4),
            ConstraintRecord(constraint_id="c_cvv_discard", title="Purge CVV Post-Auth", description="Never retain CVV post-authorization", status="active", introduced_message_pos=8),
        ],
    )
    conversations.append(conv3)

    tasks.append(
        BenchmarkTaskRecord(
            task_id="task_fintech_fact_01",
            conversation_id=c3_id,
            task_type=TaskCategory.FACT_RETRIEVAL,
            question="What is the maximum allowable end-to-end settlement latency for SEPA Instant transactions?",
            reference_answer="10 seconds.",
            accepted_answers=["10 seconds", "10s", "strictly 10 seconds"],
            structured_answer={"latency": 10, "unit": "seconds"},
            evidence_message_ids=[f"{c3_id}_m002"],
            evidence_spans=[EvidenceSpan(message_id=f"{c3_id}_m002", start_char=73, end_char=83, text="10 seconds")],
            context_cutoff=13,
            difficulty=DifficultyLevel.EASY,
            answerable=True,
            evaluation_rubric="Exact or normalized 10 seconds.",
            split="train",
        )
    )

    tasks.append(
        BenchmarkTaskRecord(
            task_id="task_fintech_entity_01",
            conversation_id=c3_id,
            task_type=TaskCategory.ENTITY_RESOLUTION,
            question="Who are the two individuals responsible for signing off on the final QSA compliance report, and what are their respective roles?",
            reference_answer="Elena Vasquez (Chief Information Security Officer / CISO) and Tom Bennett (Internal Audit Director).",
            accepted_answers=["Elena Vasquez (CISO) and Tom Bennett (Audit Director)"],
            structured_answer={"officers": [{"name": "Elena Vasquez", "role": "CISO"}, {"name": "Tom Bennett", "role": "Internal Audit Director"}]},
            evidence_message_ids=[f"{c3_id}_m012"],
            evidence_spans=[EvidenceSpan(message_id=f"{c3_id}_m012", start_char=0, end_char=68, text="Elena Vasquez is our CISO, and Tom Bennett is the Audit Director.")],
            context_cutoff=13,
            difficulty=DifficultyLevel.MEDIUM,
            answerable=True,
            evaluation_rubric="Resolves both Elena Vasquez and Tom Bennett with correct roles.",
            split="train",
        )
    )

    return conversations, tasks


def save_fixtures_to_disk(output_dir: str = "data/fixtures"):
    import os
    os.makedirs(output_dir, exist_ok=True)
    convs, tasks = build_synthetic_fixtures()

    convs_data = [c.model_dump() for c in convs]
    tasks_data = [t.model_dump() for t in tasks]

    with open(f"{output_dir}/conversations.json", "w", encoding="utf-8") as f:
        json.dump(convs_data, f, indent=2)

    with open(f"{output_dir}/benchmark_tasks.json", "w", encoding="utf-8") as f:
        json.dump(tasks_data, f, indent=2)

    return len(convs), len(tasks)
