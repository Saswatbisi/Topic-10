import * as fs from 'fs';
import * as path from 'path';
import { AccessibilityAuditor } from '../src/accessibilityAuditor';
import { CapstoneAuditor } from '../src/capstoneAuditor';

function runComplianceAudits() {
  console.log("=== Running Topic 10 Capstone Compliance Audits ===");

  const htmlPath = path.join(__dirname, 'index.html');
  const workflowPath = path.join(__dirname, '../.github/workflows/deploy.yml');
  const viteConfigPath = path.join(__dirname, '../vite.config.js');

  if (!fs.existsSync(htmlPath)) {
    console.error(`Error: HTML file not found at ${htmlPath}`);
    process.exit(1);
  }
  if (!fs.existsSync(workflowPath)) {
    console.error(`Error: Workflow file not found at ${workflowPath}`);
    process.exit(1);
  }
  if (!fs.existsSync(viteConfigPath)) {
    console.error(`Error: Vite config file not found at ${viteConfigPath}`);
    process.exit(1);
  }

  const htmlContent = fs.readFileSync(htmlPath, 'utf8');
  const workflowContent = fs.readFileSync(workflowPath, 'utf8');
  const viteConfigContent = fs.readFileSync(viteConfigPath, 'utf8');

  const accessAuditor = new AccessibilityAuditor();
  const capstoneAuditor = new CapstoneAuditor();
  let totalViolations = 0;

  // 1. Audit WCAG 2.2 accessibility attributes
  console.log("\n1. Auditing WCAG 2.2 accessibility attributes...");
  const wcagReport = accessAuditor.auditWcagAccess(htmlContent);
  if (wcagReport.valid) {
    console.log("✅ WCAG accessibility attributes: PASSED");
  } else {
    console.error("❌ WCAG accessibility attributes: FAILED");
    wcagReport.violations.forEach(v => console.error(`  - ${v}`));
    totalViolations += wcagReport.violations.length;
  }

  // 2. Audit Core Web Vitals preconnect links
  console.log("2. Auditing Core Web Vitals preconnect links...");
  const cwvReport = accessAuditor.auditCoreWebVitals(htmlContent);
  if (cwvReport.valid) {
    console.log("✅ Core Web Vitals preconnect links: PASSED");
  } else {
    console.error("❌ Core Web Vitals preconnect links: FAILED");
    cwvReport.violations.forEach(v => console.error(`  - ${v}`));
    totalViolations += cwvReport.violations.length;
  }

  // 3. Audit GitHub Actions deployment pipelines
  console.log("3. Auditing GitHub Actions deployment workflow...");
  const deployReport = accessAuditor.auditGithubDeploy(workflowContent);
  if (deployReport.valid) {
    console.log("✅ GitHub Actions deployment workflow: PASSED");
  } else {
    console.error("❌ GitHub Actions deployment workflow: FAILED");
    deployReport.violations.forEach(v => console.error(`  - ${v}`));
    totalViolations += deployReport.violations.length;
  }

  // 4. Audit Vite config
  console.log("4. Auditing Vite configuration...");
  const viteReport = capstoneAuditor.auditViteConfig(viteConfigContent);
  if (viteReport.valid) {
    console.log("✅ Vite configuration: PASSED");
  } else {
    console.error("❌ Vite configuration: FAILED");
    viteReport.violations.forEach(v => console.error(`  - ${v}`));
    totalViolations += viteReport.violations.length;
  }

  console.log("\n=== Compliance Audit Summary ===");
  if (totalViolations === 0) {
    console.log("🎉 SUCCESS: All capstone audits passed successfully!");
    process.exit(0);
  } else {
    console.error(`💥 FAILURE: Found ${totalViolations} compliance violations in the codebase.`);
    process.exit(1);
  }
}

runComplianceAudits();
