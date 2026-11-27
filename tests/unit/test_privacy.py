import pytest
from longcontext.datasets.privacy import PrivacyScanner
from longcontext.shared.schemas import PrivacyStatus


def test_privacy_scanner_redacts_email_and_key():
    scanner = PrivacyScanner(quarantine_threshold=5)
    text = "Contact me at research@university.edu with api_key: test_dummy_token_1234567890."
    cleaned, status, redactions = scanner.scan_and_redact(text)

    assert "[REDACTED_EMAIL]" in cleaned
    assert "[REDACTED_API_KEY]" in cleaned
    assert "research@university.edu" not in cleaned
    assert status == PrivacyStatus.REDACTED
    assert "EMAIL" in redactions
    assert "API_KEY" in redactions


def test_privacy_scanner_quarantines_excessive_pii():
    scanner = PrivacyScanner(quarantine_threshold=3)
    text = "SSN is 000-11-2222 and credit card is 1234-5678-9012-3456."
    cleaned, status, redactions = scanner.scan_and_redact(text)

    assert status == PrivacyStatus.QUARANTINED
    assert "[REDACTED_GOV_ID]" in cleaned
    assert "[REDACTED_FINANCIAL_ID]" in cleaned
