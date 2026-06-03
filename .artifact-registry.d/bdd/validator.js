#!/usr/bin/env node
// BDD/Gherkin Validator

const fs = require('fs');
const path = require('path');

function validateGherkin(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    let errors = [];
    let warnings = [];
    
    // Check 1: Feature statement exists (required)
    if (!content.match(/^Feature:/m)) {
        errors.push('Missing Feature: statement');
    }
    
    // Check 2: As a / I want / So that format
    const hasAsA = content.match(/As a /);
    const hasIWant = content.match(/I want to /);
    const hasSoThat = content.match(/So that /);
    
    if (!hasAsA) warnings.push('Consider adding "As a [role]" to Feature description');
    if (!hasIWant) warnings.push('Consider adding "I want to [action]" to Feature description');
    if (!hasSoThat) warnings.push('Consider adding "So that [benefit]" to Feature description');
    
    // Check 3: Count scenarios (between 4 and 7)
    const scenarioMatches = content.match(/^\s*Scenario:/gm);
    const scenarioOutlineMatches = content.match(/^\s*Scenario Outline:/gm);
    const totalScenarios = (scenarioMatches?.length || 0) + (scenarioOutlineMatches?.length || 0);
    
    if (totalScenarios < 4) {
        errors.push(`Only ${totalScenarios} scenarios found. Minimum is 4.`);
    }
    if (totalScenarios > 7) {
        warnings.push(`${totalScenarios} scenarios found. Consider splitting feature (max 7 recommended).`);
    }
    
    // Check 4: Each scenario must have Given/When/Then
    const scenarioBlocks = content.split(/^\s*Scenario:|^\s*Scenario Outline:/m);
    for (let i = 1; i < scenarioBlocks.length; i++) {
        const block = scenarioBlocks[i];
        const hasGiven = block.match(/^\s*Given /m);
        const hasWhen = block.match(/^\s*When /m);
        const hasThen = block.match(/^\s*Then /m);
        
        if (!hasGiven) warnings.push(`Scenario ${i}: Missing Given step`);
        if (!hasWhen) warnings.push(`Scenario ${i}: Missing When step`);
        if (!hasThen) warnings.push(`Scenario ${i}: Missing Then step`);
    }
    
    // Check 5: Tags format @domain-{NN}
    const domainTag = content.match(/@domain-(\d+)/);
    if (!domainTag) {
        warnings.push('Missing @domain-{NN} tag. Add at top of feature file.');
    }
    
    // Check 6: File size (max 5KB)
    const sizeKB = fs.statSync(filePath).size / 1024;
    if (sizeKB > 5) {
        warnings.push(`File size ${sizeKB.toFixed(1)}KB exceeds 5KB recommendation`);
    }
    
    // Output
    console.log(`\n📄 Validating: ${path.basename(filePath)}`);
    console.log(`   Scenarios: ${totalScenarios}`);
    
    if (errors.length === 0 && warnings.length === 0) {
        console.log(`✅ BDD feature is valid`);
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
        console.error('Usage: node validator.js <path-to.feature>');
        process.exit(1);
    }
    const isValid = validateGherkin(filePath);
    process.exit(isValid ? 0 : 1);
}

module.exports = { validateGherkin };
