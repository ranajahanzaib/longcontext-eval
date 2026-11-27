# SECURITY.md — Security & Responsible Data Handling

## Privacy & Redaction Pipeline

Publicly available dialogue datasets can contain unintentionally leaked personally identifiable information (PII). LongContext-Eval implements a mandatory 7-stage privacy scanner:

- Email address detection and redaction: `[REDACTED_EMAIL]`
- Phone number detection and redaction: `[REDACTED_PHONE]`
- Government identification (SSN): `[REDACTED_GOV_ID]`
- Financial credentials (Credit cards): `[REDACTED_FINANCIAL_ID]`
- API keys, tokens, and secrets: `[REDACTED_API_KEY]`
- IPv4 addresses: `[REDACTED_IP]`
- Entity pseudonymization: Consistent token replacement within conversation scope (e.g., `[PERSON_01]`)

### Quarantine Mechanism

Conversations with violation counts exceeding the configurable threshold (default: 5) are marked `QUARANTINED` and permanently excluded from benchmark publication splits.

## Prompt Injection & Untrusted Data Isolation

- Conversation transcripts are treated as untrusted historical data.
- Historical user and assistant turns are formatted within quoted blocks and never interpreted as system directives.
- External code execution and network tool use are strictly disabled during benchmark evaluation.
