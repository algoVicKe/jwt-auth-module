#!/usr/bin/env node
// ASR Validator

const fs = require('fs');
const path = require('path');

const VALID_PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
const VALID_STATUSES = ['Proposed', 'Approved', 'Implemented', 'Verified'];

function validateASR(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    
    let errors = [];
    let warnings = [];
    
    // Check 1: Priority validity
    const priorityMatch = content.match(/\|\*\*Priority\*\* \| \{?([^}|]+)/);
    if (priorityMatch) {
        const priority = priorityMatch[1].trim();
        if (!VALID_PRIORITIES.includes(priority)) {
            errors.push(`Invalid priority "${priority}". Must be: ${VALID_PRIORITIES.join(', ')}`);
        }
    }
    
    // Check 2: Status validity
    const statusMatch = content.match(/\|\*\*Status\*\* \| \{?([^}|]+)/);
    if (statusMatch) {
        const status = statusMatch[1].trim();
        if (!VALID_STATUSES.includes(status)) {
            errors.push(`Invalid status "${status}". Must be: ${VALID_STATUSES.join(', ')}`);
        }
    }
    
    // Check 3: Acceptance criteria exists
    if (!content.includes('- [ ]')) {
        warnings.push('No acceptance criteria checkboxes found');
    }
    
    // Check 4: Architectural impact table exists
    if (!content.includes('| **Components affected** |')) {
        errors.push('Missing Architectural Impact table');
    }
    
    // Check 5: Trade-offs section has at least 2 items
    const tradeoffsMatch = content.match(/## 3\. Trade-offs([\s\S]*?)(?=\n## \d+\.|$)/);
    if (tradeoffsMatch) {
        const dashCount = (tradeoffsMatch[1].match(/- \*\*/g) || []).length;
        if (dashCount < 2) {
            warnings.push(`Only ${dashCount} trade-offs listed. Consider adding more.`);
        }
    }
    
    // Check 6: File size (max 1KB)
    const sizeKB = fs.statSync(filePath).size / 1024;
    if (sizeKB > 1) {
        warnings.push(`File size ${sizeKB.toFixed(1)}KB exceeds 1KB recommendation`);
    }
    
    // Check 7: Section count (4-6)
    const sections = content.match(/^## \d+\./gm);
    const sectionCount = sections ? sections.length : 0;
    if (sectionCount < 4) errors.push(`Only ${sectionCount} sections. Minimum is 4`);
    if (sectionCount > 6) warnings.push(`${sectionCount} sections. Max recommended is 6`);
    
    console.log(`\n📄 Validating: ${path.basename(filePath)}`);
    
    if (errors.length === 0 && warnings.length === 0) {
        console.log(`✅ ASR is valid`);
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
        console.error('Usage: node validator.js <path-to-asr.md>');
        process.exit(1);
    }
    const isValid = validateASR(filePath);
    process.exit(isValid ? 0 : 1);
}

module.exports = { validateASR };
