import re
from typing import Dict, List, Tuple
from longcontext.shared.schemas import MessageRecord, PrivacyStatus


EMAIL_REGEX = re.compile(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+")
PHONE_REGEX = re.compile(r"(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}")
API_KEY_REGEX = re.compile(r"(?:api[_-]?key|token|secret)[\s:=]+['\"]?([a-zA-Z0-9_\-]{16,})['\"]?", re.IGNORECASE)
SSN_REGEX = re.compile(r"\b\d{3}-\d{2}-\d{4}\b")
CREDIT_CARD_REGEX = re.compile(r"\b(?:\d{4}[-\s]?){3}\d{4}\b")
IPV4_REGEX = re.compile(r"\b(?:\d{1,3}\.){3}\d{1,3}\b")


class PrivacyScanner:
    """Scans text for sensitive personal data, secrets, and identifiers."""

    def __init__(self, quarantine_threshold: int = 5):
        self.quarantine_threshold = quarantine_threshold

    def scan_and_redact(
        self, text: str, entity_pseudonyms: Dict[str, str] = None
    ) -> Tuple[str, PrivacyStatus, List[str]]:
        redactions = []
        violations_count = 0
        cleaned = text

        # 1. API Keys and Tokens
        def redact_key(match):
            nonlocal violations_count
            violations_count += 2
            redactions.append("API_KEY")
            return "[REDACTED_API_KEY]"

        cleaned = API_KEY_REGEX.sub(redact_key, cleaned)

        # 2. SSN
        if SSN_REGEX.search(cleaned):
            violations_count += 3
            redactions.append("SSN")
            cleaned = SSN_REGEX.sub("[REDACTED_GOV_ID]", cleaned)

        # 3. Credit Cards
        if CREDIT_CARD_REGEX.search(cleaned):
            violations_count += 3
            redactions.append("CREDIT_CARD")
            cleaned = CREDIT_CARD_REGEX.sub("[REDACTED_FINANCIAL_ID]", cleaned)

        # 4. Emails
        if EMAIL_REGEX.search(cleaned):
            violations_count += 1
            redactions.append("EMAIL")
            cleaned = EMAIL_REGEX.sub("[REDACTED_EMAIL]", cleaned)

        # 5. Phones
        if PHONE_REGEX.search(cleaned):
            violations_count += 1
            redactions.append("PHONE")
            cleaned = PHONE_REGEX.sub("[REDACTED_PHONE]", cleaned)

        # 6. IPs
        if IPV4_REGEX.search(cleaned):
            violations_count += 1
            redactions.append("IPV4")
            cleaned = IPV4_REGEX.sub("[REDACTED_IP]", cleaned)

        # 7. Apply consistent entity pseudonyms if provided
        if entity_pseudonyms:
            for entity, pseudonym in entity_pseudonyms.items():
                if entity in cleaned:
                    cleaned = re.sub(rf"\b{re.escape(entity)}\b", pseudonym, cleaned)

        status = PrivacyStatus.APPROVED
        if violations_count >= self.quarantine_threshold:
            status = PrivacyStatus.QUARANTINED
        elif redactions:
            status = PrivacyStatus.REDACTED

        return cleaned, status, redactions

    def process_messages(self, messages: List[MessageRecord]) -> Tuple[List[MessageRecord], PrivacyStatus]:
        overall_status = PrivacyStatus.APPROVED
        processed = []
        for msg in messages:
            cleaned_content, status, redactions = self.scan_and_redact(msg.content)
            msg_copy = msg.model_copy(
                update={"content": cleaned_content, "redaction_status": status}
            )
            processed.append(msg_copy)
            if status == PrivacyStatus.QUARANTINED:
                overall_status = PrivacyStatus.QUARANTINED
            elif status == PrivacyStatus.REDACTED and overall_status != PrivacyStatus.QUARANTINED:
                overall_status = PrivacyStatus.REDACTED

        return processed, overall_status
