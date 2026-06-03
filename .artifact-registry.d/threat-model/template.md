# STRIDE Threat Model: {Component Name}

| Property | Value |
|----------|-------|
| **Component** | {Name} |
| **Domain** | #{N} |
| **Review Date** | {YYYY-MM-DD} |
| **Reviewers** | {Names} |
| **Next Review** | {YYYY-MM-DD} |

---

## System Diagram

```mermaid
flowchart LR
    subgraph Trust Boundary
        Component1[Component 1] --> Component2[Component 2]
        Component2 --> DataStore[(Data Store)]
    end
    
    User[External User] -->|HTTP| Component1
    Component2 -->|API| External[External Service]
