import { DeployAuditor } from '../src/deployAuditor';

describe('LMS Final Capstone Deployment Auditor Tests', () => {
  let auditor: DeployAuditor;

  beforeEach(() => {
    auditor = new DeployAuditor();
  });

  describe('k6 load benchmark audits', () => {
    test('should pass on scripts declaring k6 imports', () => {
      const code = `
        import http from 'k6/http';
        import { check } from 'k6';

        export const options = { vus: 10, duration: '30s' };
        export default function() { http.get('http://localhost:3000'); }
      `;
      const report = auditor.auditK6Benchmarks(code);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag folder when k6 scripts are missing', () => {
      const code = `
        // Regular JS test code missing k6 imports
        console.log("No benchmarks");
      `;
      const report = auditor.auditK6Benchmarks(code);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("Repository must declare k6 API performance test scripts");
    });
  });

  describe('Docker multi-stage audits', () => {
    test('should pass on Dockerfiles using multiple build stages', () => {
      const code = `
        FROM node:20-alpine AS builder
        WORKDIR /app
        COPY . .
        RUN npm run build

        FROM node:20-alpine AS runner
        WORKDIR /app
        COPY --from=builder /app/dist ./dist
        CMD ["node", "dist/main.js"]
      `;
      const report = auditor.auditDockerMultiStage(code);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag Dockerfiles using only single staging', () => {
      const code = `
        FROM node:20-alpine
        WORKDIR /app
        COPY . .
        RUN npm run build
        CMD ["node", "dist/main.js"]
      `; // Only 1 FROM statement
      const report = auditor.auditDockerMultiStage(code);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("Dockerfile must declare optimized multi-stage build instructions");
    });
  });

  describe('Swagger OpenAPI audits', () => {
    test('should pass on bootstraps compiling SwaggerModule documentations', () => {
      const code = `
        import { NestFactory } from '@nestjs/core';
        import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
        import { AppModule } from './app.module';

        async function bootstrap() {
          const app = await NestFactory.create(AppModule);
          const config = new DocumentBuilder().setTitle('LMS').build();
          const doc = SwaggerModule.createDocument(app, config);
          SwaggerModule.setup('api', app, doc);
        }
      `;
      const report = auditor.auditSwaggerOpenAPI(code);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag bootstraps missing Swagger module configurations', () => {
      const code = `
        import { NestFactory } from '@nestjs/core';
        import { AppModule } from './app.module';

        async function bootstrap() {
          const app = await NestFactory.create(AppModule);
          await app.listen(3000);
        }
      `; // Missing SwaggerModule initializations
      const report = auditor.auditSwaggerOpenAPI(code);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("Bootstrap config must compile Swagger documentation utilizing SwaggerModule");
    });
  });
});
