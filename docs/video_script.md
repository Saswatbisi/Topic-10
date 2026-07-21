# Topic 10 Capstone (Part 2) Walkthrough Video Script

This script provides a detailed, ~10-minute spoken guide for presenting the Topic 10 Capstone deliverables. It covers theoretical concepts of GitOps, Observability, Runbooks, ADRs, Incident Simulations, and walks through terminal commands.

---

## Video Outline & Timeline
*   **0:00 - 0:45**: Introduction & Objective
*   **0:45 - 2:30**: System Architecture & Tech Stack (Theoretical Context)
*   **2:30 - 4:30**: Architecture Decision Records (ADRs) & Tool Choices
*   **4:30 - 6:30**: Code Review: Runbook Auditor & Jest Test Suites
*   **6:30 - 8:30**: Incident Simulation & Root Cause Analysis (RCA) Theory
*   **8:30 - 9:30**: Live Execution Guide (Terminal Commands)
*   **9:30 - 10:00**: Conclusion & Operational Best Practices

---

### Segment 1: Introduction & Objective (0:00 - 0:45)
**Visual**: Show your face on camera, then transition to sharing the screen with the `README.md` file.

**Spoken Script**:
> "Hello everyone, and welcome to this video walkthrough for Topic 10 Capstone Part 2. My name is Saswat Bisi. In this capstone, we transition from building software pipelines to verifying and maintaining operational excellence, system resiliency, and documentation-as-code.
>
> Today, we will examine our cloud-native DevOps architecture, review the automated compliance code written in TypeScript, validate our Incident Runbooks and Architectural Decision Records, walk through a simulated production outage, and run the verification test suite in the terminal."

---

### Segment 2: System Architecture & Tech Stack (0:45 - 2:30)
**Visual**: Open `docs/architecture-diagram.png` in the image viewer or browser.

**Spoken Script**:
> "Let's begin with the big picture: our system architecture. In modern cloud-native systems, complexity grows rapidly. To manage this safely, we use a GitOps delivery model paired with an observability loop.
>
> On the left of our diagram, the application repository triggers a Continuous Integration pipeline. We execute security scans at this gate to ensure no security vulnerabilities, exposed secrets, or misconfigurations reach production. 
> 
> Once passing, we use ArgoCD to pull declarative configurations from our Config Repo and synchronize them with the EKS cluster.
> 
> Within the cluster, our application pods are managed by Kubernetes Deployments and scaled dynamically by the Horizontal Pod Autoscaler (HPA) based on CPU utilization metrics.
> 
> On the right, we close the loop with an observability stack. Prometheus acts as our metrics collector, scraping endpoints every few seconds. When thresholds are breached, Alertmanager routes alerts to Slack and PagerDuty, where the on-call team responds using our Runbooks."

---

### Segment 3: Architecture Decision Records (ADRs) & Tool Choices (2:30 - 4:30)
**Visual**: Open `ADR.md` in the editor.

**Spoken Script**:
> "Now let's discuss why we selected these specific technologies. In professional engineering organizations, changes in the core technology stack are documented using Architecture Decision Records (ADRs). ADRs provide historical context and reasoning behind decisions, helping new developers understand the codebase's evolution.
>
> Under ADR 1, we choose ArgoCD for GitOps Continuous Delivery over Flux CD. ArgoCD operates on a pull-based model with a powerful application controller. Its Web UI provides excellent visibility, allowing operations teams to visualize relationships between services, pods, and ingress config. More importantly, it enforces automated synchronization and self-healing to automatically roll back manual edits.
>
> Under ADR 2, we choose the LGTM observability stack, consisting of Prometheus, Grafana, and Loki. Rather than utilizing expensive, proprietary agents like Datadog, we leverage Prometheus's native PromQL capabilities and lightweight collection profiles, alongside Grafana Loki for metadata-indexed log aggregation. This keeps infrastructure overhead low while providing robust telemetry."

---

### Segment 4: Code Review: Runbook Auditor & Jest Tests (4:30 - 6:30)
**Visual**: Open `src/runbookAuditor.ts` and `tests/runbook.test.ts` side-by-side.

**Spoken Script**:
> "To prevent documentation drift, we treat runbooks and architectural choices as code. We have written a TypeScript compliance utility called `RunbookAuditor` to programmatically validate our files.
>
> Looking at `src/runbookAuditor.ts`, the class implements three audit checks:
> 1. `auditRunbook`: Ensures that runbooks specify 'Escalation Pathways', 'Trigger' rules, and a step-by-step 'Remediation Protocol'.
> 2. `auditArchitectureADR`: Validates that ADRs contain a 'Status' field (e.g. Accepted), 'Context', and a 'Decision'.
> 3. `auditRCAReport`: Verifies that incident reports contain an 'Incident Title', a 'Timeline', and 'Preventative Actions'.
>
> We also defined a `PrometheusAlertSimulator` class to test alert logic. If a simulated container's CPU exceeds 85% for 5 or more minutes, the `K8sPodCpuUtilizationHigh` alert is successfully evaluated to fire.
>
> Let's look at `tests/runbook.test.ts`. We have written unit tests for each of these rules. Crucially, the tests read the actual `Runbook.md`, `ADR.md`, and `post_incident_report.md` files from the disk and pass them to the auditor. This guarantees that any changes to our documentation are checked by our CI pipeline, preventing incomplete documents from being pushed."

---

### Segment 5: Incident Simulation & RCA Theory (6:30 - 8:30)
**Visual**: Open `post_incident_report.md` in the editor.

**Spoken Script**:
> "Resiliency must be practiced, which is why we simulated an incident. The incident simulation target was a critical outage where a malformed pipeline script scaled the production app replicas down to zero.
>
> Theoretically, here is what happens:
> 1. The replica count reaches 0. Request routers find no active endpoints, producing HTTP 503 errors.
> 2. Prometheus queries Kubernetes API metrics. The rule `kube_deployment_status_replicas_available == 0` evaluates to true.
> 3. After a 2-minute buffer, the alert changes status from Pending to Firing.
> 4. Alertmanager formats the JSON payload and pushes webhook alerts to Slack and PagerDuty.
>
> In our Post-Incident Root Cause Analysis, we documented the event logs and timeline. Triage was quick because the on-call engineer followed the Runbook, executed status queries, identified that no pods were scheduled, and patched the deployment back to 3 replicas.
>
> To ensure this specific event never causes an outage again, our preventative action is to configure ArgoCD's self-healing policy. If someone or something manual tries to scale down the deployment, ArgoCD immediately syncs and overrides the cluster back to the Git source of truth."

---

### Segment 6: Live Execution Guide & Terminal Commands (8:30 - 9:30)
**Visual**: Open the terminal window in your IDE.

**Spoken Script**:
> "Now, let's look at what commands we run to execute the TypeScript codebase and verify our systems.
>
> First, we run `npm install` to load all package dependencies, including TypeScript compiler (`tsc`), Jest, and TypeScript Node execution engine (`ts-node`).
>
> Let's run the installation:
> [Execute in terminal: npm install]
> 
> Next, to compile our TypeScript code into JavaScript, we run our build script:
> [Execute in terminal: npm run build]
> 
> To execute our test suite and verify that all 21 test cases pass—including the compliance checks for our actual markdown files on disk—we run our Jest test suite:
> [Execute in terminal: npm run test]
>
> As you can see, all 21 tests pass, validating that our code and our operational documentation are fully compliant."

---

### Segment 7: Conclusion & Best Practices (9:30 - 10:00)
**Visual**: Show your face on camera or show the final repository files list.

**Spoken Script**:
> "To summarize, in this capstone we have built a highly resilient operational model. We validated that:
> - Our documentation complies with strict automated standards.
> - Our alerting thresholds are defined and simulated.
> - Our incident response procedures are clear, testable, and robust.
> - GitOps auto-sync is established to self-heal operational drift.
> 
> This completes the Capstone Part 2 walkthrough. Thank you for watching!"

---

## 4. Commands Reference Table for Presenter

Below are the commands you should run in the terminal during the walkthrough:

| Step | Command | Purpose |
| :--- | :--- | :--- |
| **1** | `npm install` | Install npm packages and test runtimes. |
| **2** | `npm run build` | Compile TS source files to JS (`dist/`). |
| **3** | `npm run test` | Run the complete Jest verification test suite. |
| **4** | `git status` | Verify the status of the local Git repository. |
