import pytest
from longcontext.shared.schemas import (
    ConversationRecord,
    MessageRecord,
    MessageRole,
    PrivacyStatus,
    RedistributionStatus,
    TaskCategory,
    BenchmarkTaskRecord,
)


def test_message_record_creation():
    msg = MessageRecord(
        message_id="msg_001",
        conversation_id="conv_001",
        position=0,
        role=MessageRole.USER,
        content="Hello, this is a test prompt.",
        token_counts={"approx": 6},
    )
    assert msg.message_id == "msg_001"
    assert msg.role == MessageRole.USER
    assert msg.redaction_status == PrivacyStatus.APPROVED


def test_conversation_record_validation():
    msg = MessageRecord(
        message_id="msg_001",
        conversation_id="conv_001",
        position=0,
        role=MessageRole.USER,
        content="Test",
    )
    conv = ConversationRecord(
        conversation_id="conv_001",
        source_dataset="test_source",
        messages=[msg],
        message_count=1,
    )
    assert conv.conversation_id == "conv_001"
    assert conv.redistribution_status == RedistributionStatus.SYNTHETIC_FIXTURE
