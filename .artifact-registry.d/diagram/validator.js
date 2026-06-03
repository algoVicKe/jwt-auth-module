#!/usr/bin/env node
// C4 Diagram Validator

const fs = require('fs');
const path = require('path');

const VALID_LEVELS = ['1', '2', '3', '4'];
const LEVEL_NAMES = {
    '1': 'System Context',
    '2': 'Container',
    '3': 'Component',
    '4': 'Code'
};

function validateDiagram(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    
    let errors = [];
    let warnings = [];
    
    // Check 1: Valid level
    const levelMatch = content.match(/\|\*\*Level\*\* \| \{?([^}|]+)/);
    if (levelMatch) {
        const level = levelMatch[1].trim();
        if (!VALID_LEVELS.includes(level)) {
            errors.push(`Invalid level "${level}". Must be 1, 2, 3, or 4`);
        }
    } else {
        errors.push('Missing Level field');
    }
    
    // Check 2: Mermaid code block exists
    if (!content.includes('```mermaid')) {
        errors.push('No Mermaid code block found');
    }
    
    // Check 3: C4Context or C4Container syntax
    const hasC4Syntax = content.includes('C4Context') || 
                        content.includes('C4Container') ||
                        content.includes('C4Component') ||
                        content.includes('flowchart') ||
                        content.includes('sequenceDiagram');
    
    if (!hasC4Syntax) {
        warnings.push('Diagram does not use C4 syntax (C4Context, C4Container, etc.)');
    }
    
    // Check 4: Element descriptions table exists
    if (!content.includes('## Element Descriptions')) {
        warnings.push('Missing Element Descriptions section');
    }
    
    // Check 5: At least one diagram (not counting examples)
    const mermaidBlocks = (content.match(/```mermaid/g) || []).length;
    if (mermaidBlocks < 1) {
        errors.push(`No diagrams found. Add at least one Mermaid diagram.`);
    }
    if (mermaidBlocks > 4) {
        warnings.push(`${mermaidBlocks} diagrams found. Max recommended is 4 (one per C4 level).`);
    }
    
    // Check 6: File size (max 10KB)
    const sizeKB = fs.statSync(filePath).size / 1024;
    if (sizeKB > 10) {
        warnings.push(`File size ${sizeKB.toFixed(1)}KB exceeds 10KB recommendation`);
    }
    
    console.log(`\n📄 Validating: ${path.basename(filePath)}`);
    console.log(`   Mermaid blocks: ${mermaidBlocks}`);
    
    if (errors.length === 0 && warnings.length === 0) {
        console.log(`✅ C4 diagram is valid`);
        return true;
    }
    
    if (errors.length > 0) {
        console.log(`❌ ERRORS:`);
        errors.forEach(e => console.log(`   - ${e}`));
    }
    
    if (warnings.length > 0) {
        console.log(`⚠️  WARNINGS:`);
        warnings.forEach(w => console.log(`   - ${w}`));
    }
    
    return errors.length === 0;
}

if (require.main === module) {
    const filePath = process.argv[2];
    if (!filePath) {
        console.error('Usage: node validator.js <path-to-diagram.md>');
        process.exit(1);
    }
    const isValid = validateDiagram(filePath);
    process.exit(isValid ? 0 : 1);
}

module.exports = { validateDiagram };
