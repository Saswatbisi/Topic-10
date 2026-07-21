export interface AuditReport {
  valid: boolean;
  violations: string[];
}

export interface LighthouseScorecard {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
}

export interface DemoManifest {
  videoDurationSeconds: number;
  stepsExposed: string[];
}

export class CapstoneAuditor {
  // 1. Audit Vite Config for bundle size optimization settings
  public auditViteConfig(content: string): AuditReport {
    const violations: string[] = [];

    const hasVisualizer = /visualizer|rollup-plugin-visualizer/i.test(content);
    const hasManualChunks = /manualChunks/i.test(content);

    if (!hasVisualizer) {
      violations.push("Build Compliance Error: Build configurations must declare bundle visualizer plugins.");
    }

    if (!hasManualChunks) {
      violations.push("Build Compliance Error: Build configurations must define Rollup `manualChunks` vendor splits.");
    }

    return {
      valid: violations.length === 0,
      violations
    };
  }

  // 2. Audit Lighthouse Scorecard metric scores
  public auditLighthouseScore(scorecard: LighthouseScorecard): AuditReport {
    const violations: string[] = [];

    if (scorecard.performance < 90) {
      violations.push(`Lighthouse Compliance Error: Lighthouse Performance score must be at least 90 (Received: ${scorecard.performance}).`);
    }

    if (scorecard.accessibility < 90) {
      violations.push(`Lighthouse Compliance Error: Lighthouse Accessibility score must be at least 90 (Received: ${scorecard.accessibility}).`);
    }

    return {
      valid: violations.length === 0,
      violations
    };
  }

  // 3. Audit Demo Manifest parameters
  public auditDemoManifest(manifest: DemoManifest): AuditReport {
    const violations: string[] = [];

    // Max limit is 8 minutes (480 seconds)
    if (manifest.videoDurationSeconds > 480) {
      violations.push("Demo Compliance Error: Demo video duration exceeds the 8-minute limit.");
    }

    if (!manifest.stepsExposed.includes("app-walkthrough")) {
      violations.push("Demo Compliance Error: Demo must show application UI walkthrough.");
    }

    if (!manifest.stepsExposed.includes("lighthouse-scores")) {
      violations.push("Demo Compliance Error: Demo must walk through Lighthouse audit results.");
    }

    return {
      valid: violations.length === 0,
      violations
    };
  }
}
