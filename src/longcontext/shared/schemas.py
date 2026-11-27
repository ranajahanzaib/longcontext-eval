from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Any, Dict, List, Optional, Union
from pydantic import BaseModel, Field, ConfigDict


class MessageRole(str, Enum):
    SYSTEM = "system"
    USER = "user"
    ASSISTANT = "assistant"
    TOOL = "tool"


class PrivacyStatus(str, Enum):
    RAW = "raw"
    REDACTED = "redacted"
    QUARANTINED = "quarantined"
    APPROVED = "approved"


class RedistributionStatus(str, Enum):
    UNRESTRICTED = "unrestricted"
    RESEARCH_ONLY = "research_only"
    RESTRICTED_SOURCE = "restricted_source"
    SYNTHETIC_FIXTURE = "synthetic_fixture"


class TaskCategory(str, Enum):
    FACT_RETRIEVAL = "fact_retrieval"
    CONSTRAINT_TRACKING = "constraint_tracking"
    TEMPORAL_ORDERING = "temporal_ordering"
    ENTITY_RESOLUTION = "entity_resolution"
    CONTRADICTION_DETECTION = "contradiction_detection"
    CONVERSATION_SUMMARIZATION = "conversation_summarization"
    TOPIC_RETRIEVAL = "topic_retrieval"


class DifficultyLevel(str, Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"
    ADVERSARIAL = "adversarial"


class AnnotationStatus(str, Enum):
    CANDIDATE = "candidate"
    DRAFT = "draft"
    AWAITING_REVIEW = "awaiting_review"
    REVIEWED = "reviewed"
    ADJUDICATED = "adjudicated"
    APPROVED = "approved"
    RELEASED = "released"
    REJECTED = "rejected"
    QUARANTINED = "quarantined"


class AnnotationProvenance(str, Enum):
    MANUALLY_AUTHORED = "manually_authored"
    AUTOMATICALLY_GENERATED = "automatically_generated"
    LLM_ASSISTED = "llm_assisted"
    HUMAN_REVIEWED = "human_reviewed"
    DOUBLE_ANNOTATED = "double_annotated"
    ADJUDICATED = "adjudicated"


class MessageRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")

    message_id: str
    conversation_id: str
    position: int
    role: MessageRole
    content: str
    timestamp: Optional[str] = None
    token_counts: Dict[str, int] = Field(default_factory=dict)
    topic_ids: List[str] = Field(default_factory=list)
    redaction_status: PrivacyStatus = PrivacyStatus.APPROVED


class TopicSegment(BaseModel):
    topic_id: str
    title: str
    start_message_pos: int
    end_message_pos: int
    summary: Optional[str] = None
    keywords: List[str] = Field(default_factory=list)


class EntityRecord(BaseModel):
    entity_id: str
    name: str
    entity_type: str
    canonical_form: str
    aliases: List[str] = Field(default_factory=list)
    first_mentioned_pos: int
    mention_message_ids: List[str] = Field(default_factory=list)


class ConstraintRecord(BaseModel):
    constraint_id: str
    title: str
    description: str
    status: str = "active"  # active, superseded, rejected, accepted
    introduced_message_pos: int
    superseded_by_message_pos: Optional[int] = None


class ConversationRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")

    conversation_id: str
    source_dataset: str
    source_revision: str = "1.0.0"
    source_reference: Optional[str] = None
    language: str = "en"
    message_count: int = 0
    turn_count: int = 0
    token_counts: Dict[str, int] = Field(default_factory=dict)
    topic_count: int = 0
    privacy_status: PrivacyStatus = PrivacyStatus.APPROVED
    redistribution_status: RedistributionStatus = RedistributionStatus.SYNTHETIC_FIXTURE
    messages: List[MessageRecord] = Field(default_factory=list)
    topics: List[TopicSegment] = Field(default_factory=list)
    entities: List[EntityRecord] = Field(default_factory=list)
    constraints: List[ConstraintRecord] = Field(default_factory=list)
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    schema_version: str = "1.0.0"


class EvidenceSpan(BaseModel):
    message_id: str
    start_char: int
    end_char: int
    text: str


class BenchmarkTaskRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")

    task_id: str
    conversation_id: str
    task_type: TaskCategory
    question: str
    reference_answer: str
    accepted_answers: List[str] = Field(default_factory=list)
    structured_answer: Dict[str, Any] = Field(default_factory=dict)
    evidence_message_ids: List[str] = Field(default_factory=list)
    evidence_spans: List[EvidenceSpan] = Field(default_factory=list)
    context_cutoff: int  # message index cutoff prefix available to model
    difficulty: DifficultyLevel = DifficultyLevel.MEDIUM
    answerable: bool = True
    evaluation_rubric: Optional[str] = None
    annotation_provenance: AnnotationProvenance = AnnotationProvenance.HUMAN_REVIEWED
    annotation_status: AnnotationStatus = AnnotationStatus.RELEASED
    reviewer_status: str = "approved"
    benchmark_version: str = "1.0.0"
    split: str = "test"  # train, dev, test, test_protected


class AnnotationRecord(BaseModel):
    annotation_id: str
    task_id: str
    annotator_id: str
    annotation_type: str
    annotation_content: Dict[str, Any]
    confidence: float = 1.0
    review_status: str = "approved"
    disagreement_reason: Optional[str] = None
    adjudication_status: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class EvaluationResult(BaseModel):
    model_config = ConfigDict(extra="ignore")

    result_id: str
    run_id: str
    task_id: str
    model_id: str
    strategy_id: str
    prediction: str
    retrieved_message_ids: List[str] = Field(default_factory=list)
    presented_message_ids: List[str] = Field(default_factory=list)
    presented_context_hash: str = ""
    score_components: Dict[str, float] = Field(default_factory=dict)
    input_tokens: int = 0
    output_tokens: int = 0
    latency_ms: float = 0.0
    inference_cost: float = 0.0
    error_type: Optional[str] = None
    status: str = "completed"  # completed, failed, skipped, abstained
    evaluator_version: str = "1.0.0"
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ExperimentConfig(BaseModel):
    model_config = ConfigDict(extra="ignore")

    run_id: str
    name: str
    benchmark_version: str = "1.0.0"
    dataset_split: str = "test"
    task_categories: List[TaskCategory] = Field(default_factory=list)
    model_id: str
    strategy_id: str
    token_budget: Optional[int] = 4096
    retrieval_params: Dict[str, Any] = Field(default_factory=dict)
    generation_params: Dict[str, Any] = Field(default_factory=dict)
    scoring_config: Dict[str, Any] = Field(default_factory=dict)
    random_seed: int = 42
    max_tasks: Optional[int] = None
    status: str = "completed"  # pending, running, completed, failed, cancelled
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
