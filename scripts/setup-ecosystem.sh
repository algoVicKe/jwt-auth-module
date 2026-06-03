#!/bin/bash
# ============================================================================
# ONE-TIME SETUP SCRIPT
# Run this once to initialize the ecosystem project
# ============================================================================

echo "🚀 Setting up Ecosystem Project..."
echo ""

# Create directory structure
echo "📁 Creating directory structure..."
mkdir -p docs/{decisions/adr,architecture/{asr,diagrams},requirements/{bdd,traceability},security/threat-models}
mkdir -p tests/bdd/features
mkdir -p .artifact-registry.d/{adr,bdd,asr,rtm,threat-model,diagram}
mkdir -p .github/workflows

# Create initial files
echo "📝 Creating initial files..."

# ADR index
cat > docs/decisions/adr/README.md << 'EOF'
# Architecture Decision Records

| ADR | Title | Status | Date |
|-----|-------|--------|------|
| [001](./001-choose-identity-provider.md) | Choose Identity Provider | Accepted | 2025-01-15 |
EOF

# RTM template copy
cp .artifact-registry.d/rtm/template.csv docs/requirements/traceability/rtm-domain-01.csv

# Create example ADR
cp .artifact-registry.d/adr/template.md docs/decisions/adr/001-example.md

# Initialize git
if [ ! -d .git ]; then
    echo "🔧 Initializing git repository..."
    git init
    git add .
    git commit -m "Initial ecosystem foundation with 6 artifact types"
fi

# Create .gitignore
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
*.log

# IDE
.vscode/
.idea/

# OS
.DS_Store
Thumbs.db

# Environment
.env
.env.local
EOF

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Fill in docs/decisions/adr/001-example.md with your first decision"
echo "2. Run ./scripts/validate-all.sh to check your artifacts"
echo "3. Create GitHub repo: gh repo create ecosystem-project --public --source=. --remote=origin --push"
echo "4. Enable GitHub Actions for automatic validation"
