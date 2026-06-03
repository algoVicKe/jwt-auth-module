# C4 Diagram: {System Name} - Level {N}

| Property | Value |
|----------|-------|
| **Level** | {1 \| 2 \| 3 \| 4} |
| **Level Name** | {System Context \| Container \| Component \| Code} |
| **Domain** | #{N} |
| **Last Updated** | {YYYY-MM-DD} |
| **Tool** | Mermaid |

---

## Diagram

```mermaid
C4Context
    title System Context diagram for {System Name}
    
    Person(user, "User", "A user of the system")
    
    System(system, "System Name", "Description of what the system does")
    
    System_Ext(external, "External System", "Description")
    
    Rel(user, system, "Uses")
    Rel(system, external, "Calls")
    
    UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
