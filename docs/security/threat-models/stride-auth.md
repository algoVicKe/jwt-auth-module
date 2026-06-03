# STRIDE Threat Model: JWT Authentication

| Property        | Value           |
| --------------- | --------------- |
| **Component**   | JWT Auth Module |
| **Domain**      | #1              |
| **Review Date** | 2025-01-15      |
| **Reviewers**   | Developer       |
| **Next Review** | 2025-02-15      |

---

## System Diagram

```mermaid
flowchart LR
    Client --> Auth
    Auth --> JWT
    JWT --> Validation
    Auth --> Secret[(Secret Key)]
```

---

### Spoofing

| Threat | Mitigation | Risk | Status |
|--------|------------|------|--------|
| Guess JWT secret | Strong 64+ byte secret | High | Mitigated |
| Token reuse | Short expiry + refresh tokens | Medium | Mitigated |

---

### Tampering

| Threat | Mitigation | Risk | Status |
|--------|------------|------|--------|
| Modify JWT payload | Signature verification | High | Mitigated |
| Use "none" algorithm | Restrict to HS256 only | Medium | Mitigated |

---

### Repudiation

| Threat | Mitigation | Risk | Status |
|--------|------------|------|--------|
| User denies request | Audit logs | Low | Planned |

---

### Information Disclosure

| Threat | Mitigation | Risk | Status |
|--------|------------|------|--------|
| Secrets in JWT payload | Never include secrets | High | Mitigated |
| Token sniffing | Enforce HTTPS only | High | Mitigated |

---

### Denial of Service

| Threat | Mitigation | Risk | Status |
|--------|------------|------|--------|
| Token verification flood | Rate limiting middleware | Medium | Open |

---

### Elevation of Privilege

| Threat | Mitigation | Risk | Status |
|--------|------------|------|--------|
| Role tampering | Signature validation | High | Mitigated |

---

## Risk Assessment Summary

| Risk Level | Count | Action Required |
|------------|-------|----------------|
| Critical | 0 | None |
| High | 4 | Mitigated |
| Medium | 3 | One open item |
| Low | 1 | Planned |

---

## Open Items

- [ ] Implement rate limiting middleware (Owner: Dev, Due: 2025-01-20)
