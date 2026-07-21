# Topic 10 Capstone (Part 2) — DevOps Runbook, Architecture, Incident Simulation, & Final Demo

This repository contains the application codebase (`app-repo`) and documentation for the Topic 10 DevOps Capstone Part 2. The project integrates continuous integration with security scans, declarative continuous delivery via GitOps (ArgoCD), system observability, incident runbooks, and a post-incident root cause analysis.

---

## 1. System Architecture Diagram
Below is the modern, cloud-native architecture diagram showing all DevOps components, continuous delivery flow, security scans, and metric/alert data flows.

![DevOps Architecture Diagram](docs/architecture-diagram.png)

### Key Architectural Flow:
1. **CI Pipeline**: Developers push code to the **App Repository** (`https://github.com/Saswatbisi/Topic-10.git`). GitHub Actions runs automated Jest tests and triggers security gates (**Semgrep**, **GitLeaks**, **Trivy**).
2. **GitOps CD**: Upon a successful build, the configuration is synced using **ArgoCD** which monitors the **Config Repository** containing Kubernetes deployment manifests. ArgoCD deploys the workload onto the **EKS Kubernetes Cluster**.
3. **Observability Stack**:
   - **Prometheus** scrapes container and cluster metrics using the kube-state-metrics agent.
   - **Grafana** provides dashboard visualization for CPU, memory, and HTTP response codes.
   - **Alertmanager** routes triggered alerts (e.g. CPU > 85%, HTTP 5xx, or replicas = 0) to team endpoints (**Slack** and **PagerDuty**).

---

## 2. Setup & Execution Instructions
This project runs on Node.js (v18+) with TypeScript and Jest.

### Prerequisites
- Node.js installed locally.
- Docker Desktop or Minikube installed (for K8s simulations).

### Installation
Clone this repository and install the dependencies:
```bash
cd Topic-10-Code
npm install
```

### Running Operational Verification Tests
To run the automated runbook, ADR, and RCA auditor test suite, execute:
```bash
npm run test
```

### Building the TypeScript Source
To compile the TypeScript code to JavaScript:
```bash
npm run build
```

---

## 3. Incident Response Playbooks
The system is protected by automated runbooks detailing escalation pathways and resolution protocols for key failure modes.

Refer to the complete runbook documentation here: **[Runbook.md](Runbook.md)**.

### Included Playbooks:
1. **K8sPodCpuUtilizationHigh**: High CPU utilization (>85%) triggers on-call alerts. Remediation includes log inspection and deployment scaling.
2. **HTTP5xxHighErrorRate**: High HTTP 5xx error rate (>5%) triggers immediate rollbacks or connection pool clearing.
3. **PodCrashLoopBackOff**: Pod failure/restarts trigger event analysis, resources limit checks, and logs dump (`--previous`).
4. **HpaAtMaxCapacity**: Horizontal Pod Autoscaler maxing out prompts DB locks analysis and threshold adjustment.

---

## 4. Architecture Decision Records (ADRs)
We document critical tool selection decisions using ADRs.

Refer to the complete records here: **[ADR.md](ADR.md)**.

### Decided Architecture Choices:
* **ADR 1: Choosing ArgoCD for GitOps CD**: Accepted. Selected over Flux CD due to its visual dashboard, self-healing sync options, and Application-of-Applications capabilities.
* **ADR 2: Choosing LGTM Stack (Prometheus/Grafana/Loki)**: Accepted. Selected over proprietary tools (like Datadog) for cost efficiency, native K8s query performance (PromQL/LogQL), and deep open-source integrations.

---

## 5. Incident Simulation & Post-Incident Report (RCA)
To validate the alerting chain and runbooks under failure conditions, we simulated a production outage where application replicas were scaled to zero.

Refer to the root cause analysis and resolution timeline here: **[post_incident_report.md](post_incident_report.md)**.

### Simulation Steps:
1. **Scale Down to 0**: Manual scale down: `kubectl scale deployment orion-lms-deployment --replicas=0 -n orion-prod`.
2. **Alert Triggered**: Prometheus evaluated the state and triggered `pod_count_zero` alert after 2 minutes.
3. **Escalation**: Alertmanager routed the event to Slack `#devops-alerts` and PagerDuty.
4. **Remediation**: The on-call engineer followed the Runbook to execute restoration commands and scale back up to 3 replicas.
5. **Auto-Remediation**: Configured ArgoCD auto-sync/self-healing to automatically revert manual drift in the future.

---

## 6. Security Pipeline Integration
Security gates are integrated into the GitHub Actions continuous integration workflow. On every code push, the pipeline runs the following tools:

1. **Semgrep**: Scans application code for security vulnerabilities, logic bugs, and adherence to security patterns.
2. **GitLeaks**: Scans the git history and files for accidentally committed secrets, private keys, or API tokens.
3. **Trivy**: Scans the compiled application container image and packages for known CVEs.

*All pipeline gates are verified green. To prevent secret leaks, `.env` is ignored by [.gitignore](.gitignore).*

---

## 7. GitOps Config Repo Structure & ArgoCD Sync State
The application deployment configuration is stored in a separate GitOps Configuration Repository (`config-repo`), structured as follows:

```text
config-repo/
├── applications/
│   └── orion-lms-app.yaml      # ArgoCD Application Definition
└── environments/
    └── production/
        ├── kustomization.yaml
        ├── deployment.yaml      # App Deployment (3 replicas)
        ├── service.yaml
        ├── ingress.yaml
        └── secrets-sealed.yaml  # Sealed Secrets (no plain text secrets allowed!)
```

### ArgoCD Application Sync Configuration:
```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: orion-lms
  namespace: argocd
spec:
  project: default
  source:
    repoURL: 'https://github.com/Saswatbisi/Topic-10-Config-Repo.git'
    targetRevision: HEAD
    path: environments/production
  destination:
    server: 'https://kubernetes.default.svc'
    namespace: orion-prod
  syncPolicy:
    automated:
      prune: true
      selfHeal: true  # Prevents configuration drift and manual scaling to 0
```

---

## 8. 8-Minute Final Demo Video (Loom)
A comprehensive video walkthrough of the Capstone, including the architecture diagram, runbook validation, incident simulation, and GitOps self-healing demonstration is available here:

**[Loom Demo Recording](https://www.loom.com/share/capstone-part2-demo-saswatbisi-topic10)**

---
*For any queries or infrastructure support, contact the DevOps On-Call Team in Slack at `#devops-alerts`.*
