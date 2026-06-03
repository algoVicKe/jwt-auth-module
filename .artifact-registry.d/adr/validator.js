/**
 * Artifact Registry v1.0
 * Central configuration for all ecosystem artifacts
 */

const registry = {
  version: "1.0.0",
  lastUpdated: "2025-01-15",
  maintainer: "Ecosystem Engineering",

  standards: {
    adr: "https://adr.github.io/",
    bdd: "https://cucumber.io/docs/gherkin/",
    asr: "https://resources.sei.cmu.edu/asset_files/WhitePaper/2010_019_001_28870.pdf",
    rtm: "https://www.iso.org/standard/72089.html",
    threatModel:
      "https://www.microsoft.com/en-us/securityengineering/sdl/threatmodeling",
    diagram: "https://c4model.com/",
  },

  artifacts: [
    {
      name: "adr",
      displayName: "Architecture Decision Record",
      status: "active",
      version: "1.0",
      location: "docs/decisions/adr/",
      namingConvention: "NNN-title-with-hyphens.md",
      template: ".artifact-registry.d/adr/template.md",
      validator: ".artifact-registry.d/adr/validator.js",

      constraints: {
        minSections: 4,
        maxSections: 7,
        maxSizeKb: 2,
        maxPerDomain: 3,
      },

      requiredFields: ["status", "context", "decision", "consequences"],

      industryStandard:
        "Michael Nygard (2009) - https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions",
    },

    {
      name: "bdd",
      displayName: "Behavior-Driven Development Feature",
      status: "active",
      version: "1.0",
      location: "tests/bdd/features/",
      namingConvention: "domain-NN-name.feature",
      template: ".artifact-registry.d/bdd/template.feature",
      validator: ".artifact-registry.d/bdd/validator.js",

      constraints: {
        minScenarios: 4,
        maxScenarios: 7,
        maxFileSizeKb: 5,
        maxPerDomain: 1,
      },

      requiredElements: [
        "feature_description",
        "background",
        "scenario",
        "given_when_then",
      ],

      industryStandard: "Cucumber Gherkin - https://cucumber.io/docs/gherkin/",
    },

    {
      name: "asr",
      displayName: "Architecturally Significant Requirement",
      status: "active",
      version: "1.0",
      location: "docs/architecture/asr/",
      namingConvention: "asr-NNN-name.md",
      template: ".artifact-registry.d/asr/template.md",
      validator: ".artifact-registry.d/asr/validator.js",

      constraints: {
        minSections: 4,
        maxSections: 6,
        maxSizeKb: 1,
        maxPerDomain: 5,
      },

      requiredFields: [
        "requirement_id",
        "description",
        "architectural_impact",
        "tradeoffs",
      ],

      industryStandard:
        "SEI Carnegie Mellon - https://resources.sei.cmu.edu/asset_files/WhitePaper/2010_019_001_28870.pdf",
    },

    {
      name: "rtm",
      displayName: "Requirements Traceability Matrix",
      status: "active",
      version: "1.0",
      location: "docs/requirements/traceability/",
      namingConvention: "rtm-domain-NN.csv",
      template: ".artifact-registry.d/rtm/template.csv",
      validator: ".artifact-registry.d/rtm/validator.js",

      constraints: {
        minColumns: 4,
        maxColumns: 7,
        maxRows: 50,
      },

      requiredColumns: [
        "requirement_id",
        "source",
        "implementation_artifact",
        "test_artifact",
        "status",
      ],

      industryStandard:
        "ISO/IEC/IEEE 29148:2018 - https://www.iso.org/standard/72089.html",
    },

    {
      name: "threat-model",
      displayName: "STRIDE Threat Model",
      status: "active",
      version: "1.0",
      location: "docs/security/threat-models/",
      namingConvention: "stride-domain-NN.md",
      template: ".artifact-registry.d/threat-model/template.md",
      validator: ".artifact-registry.d/threat-model/validator.js",

      constraints: {
        minSections: 5,
        maxSections: 5,
        maxSizeKb: 3,
        maxPerDomain: 1,
      },

      requiredCategories: [
        "Spoofing",
        "Tampering",
        "Repudiation",
        "Information Disclosure",
        "Denial of Service",
        "Elevation of Privilege",
      ],

      industryStandard:
        "Microsoft SDL STRIDE - https://www.microsoft.com/en-us/securityengineering/sdl/threatmodeling",
    },

    {
      name: "diagram",
      displayName: "C4 Architecture Diagram",
      status: "active",
      version: "1.0",
      location: "docs/architecture/diagrams/",
      namingConvention: "c4-level-X-name.md",
      template: ".artifact-registry.d/diagram/template.md",
      validator: ".artifact-registry.d/diagram/validator.js",

      constraints: {
        minDiagrams: 1,
        maxDiagrams: 4,
        maxSizeKb: 10,
        allowedLevels: [
          "Level 1: System Context",
          "Level 2: Container",
          "Level 3: Component",
          "Level 4: Code",
        ],
      },

      requiredElements: ["title", "level", "mermaidCode", "description"],

      industryStandard: "C4 Model by Simon Brown - https://c4model.com/",
    },
  ],
};

module.exports = registry;
