import * as fs from 'fs';
import * as path from 'path';
import { LibraryAuditor } from '../src/libraryAuditor';
import { ArchitectureAuditor } from '../src/architectureAuditor';

function runAudit() {
  console.log("=== Running SaaS UI Component Library Auditor ===");
  
  const cssPath = path.join(__dirname, 'saas-library.css');
  const htmlPath = path.join(__dirname, 'index.html');
  
  if (!fs.existsSync(cssPath)) {
    console.error(`Error: CSS file not found at ${cssPath}`);
    process.exit(1);
  }
  if (!fs.existsSync(htmlPath)) {
    console.error(`Error: HTML file not found at ${htmlPath}`);
    process.exit(1);
  }

  const cssContent = fs.readFileSync(cssPath, 'utf8');
  const htmlContent = fs.readFileSync(htmlPath, 'utf8');
  
  const auditor = new LibraryAuditor();
  const archAuditor = new ArchitectureAuditor();
  let totalViolationsCount = 0;

  // 1. Audit BEM naming conventions (Library + Architecture)
  console.log("\nAuditing CSS BEM Conventions...");
  const bemReport = auditor.auditBemConventions(cssContent);
  const archBemReport = archAuditor.auditBemNaming(cssContent);
  if (bemReport.valid && archBemReport.valid) {
    console.log("✅ BEM naming conventions: PASSED");
  } else {
    console.error("❌ BEM naming conventions: FAILED");
    bemReport.violations.forEach(v => console.error(`  - LibraryAuditor: ${v}`));
    archBemReport.violations.forEach(v => console.error(`  - ArchitectureAuditor: ${v}`));
    totalViolationsCount += bemReport.violations.length + archBemReport.violations.length;
  }

  // 2. Audit CSS Custom Properties & Design Tokens
  console.log("Auditing CSS Custom Properties & Design Tokens...");
  const varsReport = auditor.auditCustomProperties(cssContent);
  const tokensReport = archAuditor.auditDesignTokens(cssContent);
  if (varsReport.valid && tokensReport.valid) {
    console.log("✅ CSS Custom Properties & Design Tokens: PASSED");
  } else {
    console.error("❌ CSS Custom Properties & Design Tokens: FAILED");
    varsReport.violations.forEach(v => console.error(`  - LibraryAuditor: ${v}`));
    tokensReport.violations.forEach(v => console.error(`  - ArchitectureAuditor: ${v}`));
    totalViolationsCount += varsReport.violations.length + tokensReport.violations.length;
  }

  // 3. Audit CSS Selector Specificity
  console.log("Auditing CSS Selector Specificity...");
  const specificityReport = archAuditor.auditSpecificity(cssContent);
  if (specificityReport.valid) {
    console.log("✅ CSS Selector Specificity (depth <= 3): PASSED");
  } else {
    console.error("❌ CSS Selector Specificity: FAILED");
    specificityReport.violations.forEach(v => console.error(`  - ${v}`));
    totalViolationsCount += specificityReport.violations.length;
  }

  // 4. Audit CSS Subgrid rules
  console.log("Auditing CSS Subgrid Rules...");
  const subgridReport = auditor.auditSubgridRules(cssContent);
  if (subgridReport.valid) {
    console.log("✅ CSS Subgrid Rules: PASSED");
  } else {
    console.error("❌ CSS Subgrid Rules: FAILED");
    subgridReport.violations.forEach(v => console.error(`  - ${v}`));
    totalViolationsCount += subgridReport.violations.length;
  }

  // 5. Audit Popover Elements
  console.log("Auditing HTML Popover Elements...");
  const popoverReport = auditor.auditPopoverElements(htmlContent);
  if (popoverReport.valid) {
    console.log("✅ HTML Popover elements: PASSED");
  } else {
    console.error("❌ HTML Popover elements: FAILED");
    popoverReport.violations.forEach(v => console.error(`  - ${v}`));
    totalViolationsCount += popoverReport.violations.length;
  }

  console.log("\n=== Audit Summary ===");
  if (totalViolationsCount === 0) {
    console.log("🎉 SUCCESS: All SaaS UI Component Library audits passed!");
    process.exit(0);
  } else {
    console.error(`💥 FAILURE: Found ${totalViolationsCount} compliance violations in the library components.`);
    process.exit(1);
  }
}

runAudit();
