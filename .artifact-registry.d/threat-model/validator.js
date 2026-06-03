#!/usr/bin/env node
// STRIDE Threat Model Validator

const fs = require('fs');
const path = require('path');

const REQUIRED_CATEGORIES = [
    'Spoofing', 'Tampering', 'Repudiation', 
    'Information Disclosure', 'Denial of Service', 'Elevation of Privilege'
];

function validateThreatModel(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    
    let errors = [];
    let warnings = [];
    
    // Check 1: All 6 STRIDE categories present
    for (const category of REQUIRED_CATEGORIES) {
        if (!content.includes(`### ${category}`)) {
            errors.push(`Missing STRIDE category: ${category}`);
        }
    }
    
    // Check 2: Each category has at least one threat
    for (const category of REQUIRED_CATEGORIES) {
        const categorySection = content.match(new RegExp(`### ${category}([\\s\\S]*?)(?=\\n### |\\n## |$)`));
        if (categorySection) {
            const hasTableRow = categorySection[1].includes('|') && 
                                categorySection[1].includes('Threat') &&
                                categorySection[1].includes('Mitigation');
            if (!hasTableRow) {
                warnings.push(`Category "${category}" has no threats listed`);
            }
        }
    }
    
    // Check 3: Has diagram (Mermaid code block)
    if (!content.includes('```mermaid')) {
        warnings.push('No Mermaid diagram found. Add system diagram.');
    }
    
    // Check 4: Risk assessment summary exists
    if (!content.includes('## Risk Assessment Summary')) {
        errors.push('Missing Risk Assessment Summary section');
    }
    
    // Check 5: Has open items list
    if (!content.includes('- [ ]')) {
        warnings.push('No open items listed. Add action items.');
    }
    
    // Check 6: File size (max 3KB)
    const sizeKB = fs.statSync(filePath).size / 1024;
    if (sizeKB > 3) {
        warnings.push(`File size ${sizeKB.toFixed(1)}KB exceeds 3KB recommendation`);
    }
    
    console.log(`\n📄 Validating: ${path.basename(filePath)}`);
    
    if (errors.length === 0 && warnings.length === 0) {
        console.log(`✅ Threat model is valid (all 6 STRIDE categories covered)`);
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
        console.error('Usage: node validator.js <path-to-threat-model.md>');
        process.exit(1);
    }
    const isValid = validateThreatModel(filePath);
    process.exit(isValid ? 0 : 1);
}

module.exports = { validateThreatModel };
