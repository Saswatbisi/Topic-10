import { AccessibilityAuditor } from '../src/accessibilityAuditor';

describe('LMS CSS Capstone Auditor Part 2 Tests', () => {
  let auditor: AccessibilityAuditor;

  beforeEach(() => {
    auditor = new AccessibilityAuditor();
  });

  describe('WCAG accessibility audits', () => {
    test('should pass on templates declaring aria labels', () => {
      const html = `
        <button aria-label="Submit selection">Submit</button>
      `;
      const report = auditor.auditWcagAccess(html);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag templates lacking accessibility tags', () => {
      const html = `
        <button>Submit</button>
      `; // Missing screen reader descriptions helper attributes
      const report = auditor.auditWcagAccess(html);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("HTML structures must declare aria accessibility attributes or roles");
    });
  });

  describe('Core Web Vitals audits', () => {
    test('should pass on headers declaring preconnect links', () => {
      const html = `
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com">
        </head>
      `;
      const report = auditor.auditCoreWebVitals(html);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag headers lacking preconnect links', () => {
      const html = `
        <head>
          <title>Document</title>
        </head>
      `; // Missing performance connection hints
      const report = auditor.auditCoreWebVitals(html);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("Document headers must specify preconnect resource links to speed up rendering");
    });
  });

  describe('GitHub Pages deployment audits', () => {
    test('should pass on configurations setting deploy workflows', () => {
      const yaml = `
        jobs:
          deploy:
            steps:
              - uses: actions/deploy-pages@v4
      `;
      const report = auditor.auditGithubDeploy(yaml);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag configurations lacking deploy workflows', () => {
      const yaml = `
        jobs:
          build:
            steps:
              - run: npm run build
      `; // Missing deploy-pages steps
      const report = auditor.auditGithubDeploy(yaml);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("Pipeline configuration must contain deploy-pages workflow steps");
    });
  });
});
