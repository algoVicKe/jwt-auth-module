#!/usr/bin/env node
// RTM CSV Validator

const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

const REQUIRED_COLUMNS = ['requirement_id', 'source', 'description', 'implementation_artifact', 'test_artifact', 'status'];
const VALID_STATUSES = ['Pending', 'In Progress', 'Implemented', 'Verified', 'Deferred', 'Rejected'];

function validateRTM(filePath) {
    return new Promise((resolve) => {
        const content = fs.readFileSync(filePath, 'utf8');
        const lines = content.split('\n');
        const headers = lines[0].toLowerCase().split(',');
        
        let errors = [];
        let warnings = [];
        let rowCount = 0;
        
        // Check 1: Required columns exist
        for (const required of REQUIRED_COLUMNS) {
            if (!headers.includes(required)) {
                errors.push(`Missing required column: "${required}"`);
            }
        }
        
        // Check 2: Column count (4-7)
        const columnCount = headers.length;
        if (columnCount < 4) {
            errors.push(`Only ${columnCount} columns. Minimum is 4`);
        }
        if (columnCount > 7) {
            warnings.push(`${columnCount} columns. Max recommended is 7`);
        }
        
        // Check 3: Parse rows for validation
        const rows = content.split('\n').slice(1).filter(row => row.trim().length > 0);
        rowCount = rows.length;
        
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const values = row.split(',');
            
            // Check status if column exists
            const statusIndex = headers.indexOf('status');
            if (statusIndex !== -1 && values[statusIndex]) {
                const status = values[statusIndex].trim();
                if (!VALID_STATUSES.includes(status)) {
                    warnings.push(`Row ${i+2}: Invalid status "${status}"`);
                }
            }
            
            // Check requirement_id format (REQ-NNN)
            const idIndex = headers.indexOf('requirement_id');
            if (idIndex !== -1 && values[idIndex]) {
                const reqId = values[idIndex].trim();
                if (!reqId.match(/^REQ-\d{3}$/)) {
                    warnings.push(`Row ${i+2}: requirement_id "${reqId}" should follow pattern REQ-001`);
                }
            }
        }
        
        // Check 4: Row limit (max 50 per domain)
        if (rowCount > 50) {
            warnings.push(`${rowCount} rows exceeds recommended maximum of 50 per domain`);
        }
        
        console.log(`\n📄 Validating: ${path.basename(filePath)}`);
        console.log(`   Columns: ${columnCount}`);
        console.log(`   Rows: ${rowCount}`);
        
        if (errors.length === 0 && warnings.length === 0) {
            console.log(`✅ RTM is valid`);
            resolve(true);
        } else {
            if (errors.length > 0) {
                console.log(`❌ ERRORS:`);
                errors.forEach(e => console.log(`   - ${e}`));
            }
            if (warnings.length > 0) {
                console.log(`⚠️  WARNINGS:`);
                warnings.forEach(w => console.log(`   - ${w}`));
            }
            resolve(errors.length === 0);
        }
    });
}

if (require.main === module) {
    const filePath = process.argv[2];
    if (!filePath) {
        console.error('Usage: node validator.js <path-to-rtm.csv>');
        process.exit(1);
    }
    validateRTM(filePath).then(isValid => process.exit(isValid ? 0 : 1));
}

module.exports = { validateRTM };
