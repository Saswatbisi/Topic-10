# Architecture Decision Records (ADRs)

This document records the architectural choices and technical decisions made for the development, GitOps delivery, and monitoring of our systems.

---

## ADR 1: Selection of GitOps CD Tool

### Title
ADR 1: Choose ArgoCD for GitOps Continuous Delivery

### Status
Status: Accepted

### Context
We need a declarative continuous delivery (CD) engine for Kubernetes that automates resource synchronization and self-healing. The tool must watch our Git configuration repository and ensure the active Kubernetes cluster state mirrors Git. We evaluated ArgoCD and Flux CD.

### Decision
We choose **ArgoCD** as our GitOps controller. 
- **Reasoning**:
  - ArgoCD offers a highly intuitive and powerful Web UI for developers to inspect the live status, relationships, and health of Kubernetes resources.
  - It supports multiple configuration engines (Helm, Kustomize, plain manifests) natively.
  - It provides built-in multi-tenancy, single sign-on (SSO), and robust RBAC support.
  - Its Application-of-Applications pattern makes managing multi-cluster and multi-tenant platforms simple.

---

## ADR 2: Selection of Observability Stack

### Title
ADR 2: Choose Prometheus, Grafana, and Loki Stack for Cluster Observability

### Status
Status: Accepted

### Context
The application needs comprehensive monitoring, alerting, and log aggregation capabilities. We need a stack that is cost-effective, open-source, highly integrated with Kubernetes, and capable of generating real-time alerts.

### Decision
We adopt the **LGTM (Loki, Grafana, Prometheus) Stack** over proprietary choices like Datadog or ELK.
- **Reasoning**:
  - **Prometheus** provides native Kubernetes service discovery, time-series database optimized for metrics, and PromQL for writing flexible alerts (e.g., CPU utilization thresholds).
  - **Grafana** offers a single pane of glass for visual dashboards, combining both metrics (Prometheus) and logs (Loki) seamlessly.
  - **Grafana Loki** is a log aggregation system designed specifically for Kubernetes logs, storing metadata indexes rather than full-text index, which is highly cost-efficient.
  - The stack has wide community support and standard Helm charts (e.g., kube-prometheus-stack) for rapid deployment.
