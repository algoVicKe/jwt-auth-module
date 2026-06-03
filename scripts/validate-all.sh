#!/bin/bash
# ============================================================================
# MASTER VALIDATION SCRIPT
# Validates ALL artifacts in the ecosystem project
# Run from project root: ./scripts/validate-all.sh
# ============================================================================

set -e

PROJECT_ROOT=$(pwd)
REGISTRY_FILE=".artifact-registry.yml"
EXIT_CODE=0

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo "=========================================="
echo "Ecosystem Artifact Validation"
echo "=========================================="
echo ""

# Check if registry exists
if [ ! -f "$REGISTRY_FILE" ]; then
    echo -e "${RED}❌ Artifact registry not found: $REGISTRY_FILE${NC}"
    exit 1
fi

# Parse registry (using yq if available, or grep fallback)
if command -v yq &> /dev/null; then
    ARTIFACTS=$(yq eval '.artifacts[].name' $REGISTRY_FILE)
else
    # Fallback: grep for artifact names
    ARTIFACTS=$(grep -A1 "^- name:" $REGISTRY_FILE | grep -v "\-\-" | sed 's/.*name: //' | sed 's/ //g')
fi

echo -e "${BLUE}Found artifacts: $(echo $ARTIFACTS | tr '\n' ' ')${NC}"
echo ""

# Validate each artifact type
for artifact in $ARTIFACTS; do
    echo "=========================================="
    echo -e "${BLUE}Validating: $artifact${NC}"
    echo "=========================================="
    
    # Get artifact config from registry
    LOCATION=$(grep -A20 "^- name: $artifact" $REGISTRY_FILE | grep "location:" | head -1 | sed 's/.*location: "//' | sed 's/"//')
    VALIDATOR=$(grep -A20 "^- name: $artifact" $REGISTRY_FILE | grep "validator:" | head -1 | sed 's/.*validator: "//' | sed 's/"//')
    TEMPLATE=$(grep -A20 "^- name: $artifact" $REGISTRY_FILE | grep "template:" | head -1 | sed 's/.*template: "//' | sed 's/"//')
    
    # Remove leading dots if present
    LOCATION=$(echo "$LOCATION" | sed 's/^\.\///')
    VALIDATOR=$(echo "$VALIDATOR" | sed 's/^\.\///')
    
    # Check if location exists
    if [ -d "$PROJECT_ROOT/$LOCATION" ]; then
        FILE_COUNT=$(find "$PROJECT_ROOT/$LOCATION" -type f \( -name "*.md" -o -name "*.feature" -o -name "*.csv" \) 2>/dev/null | wc -l)
        echo -e "${GREEN}✓ Found $FILE_COUNT files in $LOCATION${NC}"
        
        # Validate each file in the location
        for file in $(find "$PROJECT_ROOT/$LOCATION" -type f \( -name "*.md" -o -name "*.feature" -o -name "*.csv" \) 2>/dev/null); do
            echo "  📄 $(basename $file)"
            
            # Check template compliance first
            if [ -n "$TEMPLATE" ] && [ -f "$PROJECT_ROOT/$TEMPLATE" ]; then
                TEMPLATE_SECTIONS=$(grep -c "^##" "$PROJECT_ROOT/$TEMPLATE" 2>/dev/null || echo "0")
                FILE_SECTIONS=$(grep -c "^##" "$file" 2>/dev/null || echo "0")
                
                if [ "$FILE_SECTIONS" -lt "$TEMPLATE_SECTIONS" ]; then
                    echo -e "    ${YELLOW}⚠ Template mismatch: $FILE_SECTIONS vs expected $TEMPLATE_SECTIONS sections${NC}"
                fi
            fi
            
            # Run validator if exists
            if [ -n "$VALIDATOR" ] && [ -f "$PROJECT_ROOT/$VALIDATOR" ]; then
                if node "$PROJECT_ROOT/$VALIDATOR" "$file"; then
                    echo -e "    ${GREEN}✓ Valid${NC}"
                else
                    echo -e "    ${RED}✗ Invalid${NC}"
                    EXIT_CODE=1
                fi
            else
                echo -e "    ${YELLOW}⚠ No validator found for $artifact${NC}"
            fi
        done
    else
        echo -e "${YELLOW}⚠ Location not found: $LOCATION (skipping)${NC}"
    fi
    
    echo ""
done

# Check bloat (4-7 rule)
echo "=========================================="
echo "Bloat Check (4-7 Rule)"
echo "=========================================="

for file in $(find docs tests -type f \( -name "*.md" -o -name "*.feature" \) 2>/dev/null); do
    # Count sections (H2 headings)
    SECTION_COUNT=$(grep -c "^## " "$file" 2>/dev/null || echo "0")
    
    if [ "$SECTION_COUNT" -gt 0 ]; then
        if [ "$SECTION_COUNT" -lt 4 ]; then
            echo -e "${YELLOW}⚠ $file: Only $SECTION_COUNT sections (minimum is 4)${NC}"
        elif [ "$SECTION_COUNT" -gt 7 ]; then
            echo -e "${YELLOW}⚠ $file: $SECTION_COUNT sections (maximum recommended is 7)${NC}"
        fi
    fi
done

echo ""

# Final summary
echo "=========================================="
if [ $EXIT_CODE -eq 0 ]; then
    echo -e "${GREEN}✅ ALL VALIDATIONS PASSED${NC}"
else
    echo -e "${RED}❌ VALIDATIONS FAILED - See errors above${NC}"
fi
echo "=========================================="

exit $EXIT_CODE
