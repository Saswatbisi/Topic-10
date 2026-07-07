import { RunbookAuditor, PrometheusAlertSimulator } from '../src/runbookAuditor';

describe('DevOps Capstone Part 2 Playbook & ADR Tests', () => {
  let auditor: RunbookAuditor;

  beforeEach(() => {
    auditor = new RunbookAuditor();
  });

  describe('Runbook template audits', () => {
    test('should pass validation on correct runbook formatting', () => {
      const content = `
        # Runbook
        ## Escalation Path
        Contact DevOps lead on PagerDuty.
        ## Trigger Rule
        Alert when disk usage exceeds 90%.
        ## Remediation Protocol
        1. Run cleanup logs script.
      `;
      const report = auditor.auditRunbook(content);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag configurations missing escalation rules', () => {
      const content = `
        # Runbook
        ## Trigger Rule
        Alert when CPU > 95%.
        ## Remediation
        1. Restart server.
      `; // Missing escalation
      const report = auditor.auditRunbook(content);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("must specify 'Escalation Pathways'");
    });

    test('should flag configurations missing trigger rules', () => {
      const content = `
        # Runbook
        ## Escalation Path
        Contact DevOps lead.
        ## Remediation
        1. Restart server.
      `; // Missing Trigger
      const report = auditor.auditRunbook(content);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("must define alert 'Trigger' rules");
    });
  });

  describe('Architecture Decision Record (ADR) audits', () => {
    test('should pass validation on correct ADR specs', () => {
      const content = `
        # ADR 1: Choose PostgreSQL for DB
        Status: Accepted
        ## Context
        We need relational database consistency models.
        ## Decision
        Deploy PostgreSQL database cluster using RDS.
      `;
      const report = auditor.auditArchitectureADR(content);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag ADRs missing decision status parameters', () => {
      const content = `
        # ADR 1: Choose PostgreSQL
        ## Context
        We need databases.
        ## Decision
        Use PostgreSQL.
      `; // Missing Status:
      const report = auditor.auditArchitectureADR(content);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("must specify the decision status");
    });
  });

  describe('Prometheus CPU alert trigger rules checks', () => {
    test('should trigger K8sPodCpuUtilizationHigh alert when CPU load > 85% for 6 minutes', () => {
      const simulator = new PrometheusAlertSimulator();
      const result = simulator.checkCpuAlert(88, 6);
      expect(result.alertFired).toBe(true);
      expect(result.alertName).toBe('K8sPodCpuUtilizationHigh');
    });

    test('should not trigger K8sPodCpuUtilizationHigh alert if duration is less than 5 minutes', () => {
      const simulator = new PrometheusAlertSimulator();
      const result = simulator.checkCpuAlert(88, 4);
      expect(result.alertFired).toBe(false);
    });
  });

  describe('RCA report compliance checks', () => {
    test('should pass validation on correct RCA report structure', () => {
      const content = `
        # Incident Title: High Error Rate on Checkout API
        ## Timeline
        - 14:00 Alert triggered
        - 14:05 Incident resolved
        ## Preventative Actions
        Add auto-scaling policies.
      `;
      const report = auditor.auditRCAReport(content);
      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag RCA reports missing critical sections', () => {
      const content = `
        # Incident Title: High Error Rate
        ## Preventative Actions
        None.
      `; // Missing Timeline
      const report = auditor.auditRCAReport(content);
      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("must specify the timeline");
    });
  });

  describe('Auditing actual files on disk', () => {
    test('actual Runbook.md should be compliant', () => {
      const fs = require('fs');
      const path = require('path');
      const filepath = path.join(__dirname, '../Runbook.md');
      const content = fs.readFileSync(filepath, 'utf8');
      const report = auditor.auditRunbook(content);
      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('actual docs/runbook.md should be compliant', () => {
      const fs = require('fs');
      const path = require('path');
      const filepath = path.join(__dirname, '../docs/runbook.md');
      const content = fs.readFileSync(filepath, 'utf8');
      const report = auditor.auditRunbook(content);
      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('actual ADR.md should be compliant', () => {
      const fs = require('fs');
      const path = require('path');
      const filepath = path.join(__dirname, '../ADR.md');
      const content = fs.readFileSync(filepath, 'utf8');
      const report = auditor.auditArchitectureADR(content);
      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('actual docs/ADR.md should be compliant', () => {
      const fs = require('fs');
      const path = require('path');
      const filepath = path.join(__dirname, '../docs/ADR.md');
      const content = fs.readFileSync(filepath, 'utf8');
      const report = auditor.auditArchitectureADR(content);
      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('actual post_incident_report.md should be compliant', () => {
      const fs = require('fs');
      const path = require('path');
      const filepath = path.join(__dirname, '../post_incident_report.md');
      const content = fs.readFileSync(filepath, 'utf8');
      const report = auditor.auditRCAReport(content);
      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });
  });
});




