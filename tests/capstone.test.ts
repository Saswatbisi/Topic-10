import { CapstoneAuditor } from '../src/capstoneAuditor';

describe('React Dashboard Capstone Part 2 Auditor Tests', () => {
  let auditor: CapstoneAuditor;

  beforeEach(() => {
    auditor = new CapstoneAuditor();
  });

  describe('Vite Config Bundle audits', () => {
    test('should pass validation on correct visualizers and manualChunks', () => {
      const content = `
        import { visualizer } from 'rollup-plugin-visualizer';
        export default defineConfig({
          plugins: [visualizer()],
          build: {
            rollupOptions: {
              output: {
                manualChunks(id) {
                  return 'vendor';
                }
              }
            }
          }
        });
      `;
      const report = auditor.auditViteConfig(content);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag configs missing visualizer plugins', () => {
      const content = `
        export default defineConfig({
          build: {
            rollupOptions: {
              output: {
                manualChunks(id) {
                  return 'vendor';
                }
              }
            }
          }
        });
      `; // Missing visualizer
      const report = auditor.auditViteConfig(content);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("must declare bundle visualizer plugins");
    });

    test('should flag configs missing manualChunks splits', () => {
      const content = `
        import { visualizer } from 'rollup-plugin-visualizer';
        export default defineConfig({
          plugins: [visualizer()]
        });
      `; // Missing manualChunks
      const report = auditor.auditViteConfig(content);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("must define Rollup `manualChunks` vendor splits");
    });
  });

  describe('Lighthouse Scorecard audits', () => {
    test('should pass validation on complete metric scorecards', () => {
      const scorecard = {
        performance: 92,
        accessibility: 95,
        bestPractices: 90,
        seo: 100
      };
      const report = auditor.auditLighthouseScore(scorecard);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag scorecards with low performance scores', () => {
      const scorecard = {
        performance: 85, // Failing
        accessibility: 95,
        bestPractices: 90,
        seo: 100
      };
      const report = auditor.auditLighthouseScore(scorecard);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("Performance score must be at least 90");
    });
  });

  describe('Video Demo manifest checks', () => {
    test('should pass on manifests within duration limits', () => {
      const manifest = {
        videoDurationSeconds: 400,
        stepsExposed: ['app-walkthrough', 'lighthouse-scores']
      };
      const report = auditor.auditDemoManifest(manifest);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag videos exceeding the 8-minute limit', () => {
      const manifest = {
        videoDurationSeconds: 520, // Exceeds 8 minutes
        stepsExposed: ['app-walkthrough', 'lighthouse-scores']
      };
      const report = auditor.auditDemoManifest(manifest);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("video duration exceeds the 8-minute limit");
    });

    test('should flag videos missing lighthouse walkthrough steps', () => {
      const manifest = {
        videoDurationSeconds: 300,
        stepsExposed: ['app-walkthrough']
      }; // Missing lighthouse-scores
      const report = auditor.auditDemoManifest(manifest);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("must walk through Lighthouse audit results");
    });
  });
});
