# Root Cause Analysis (RCA) - Post-Incident Report

## Incident Title
Production Outage: Orion LMS Web Application Scaled to Zero Replicas (Pod Count Zero Alert)

---

## Executive Summary
On July 7, 2026, the Orion LMS deployment in the production namespace (`orion-prod`) experienced a complete service outage. A configuration deployment error scaled the application replicas to 0. The automated Prometheus alerting rule `pod_count_zero` fired, notifying the DevOps on-call team. The incident was resolved within 8 minutes by following the established incident response runbook.

- **Status**: Resolved
- **Severity**: Critical (P1)
- **Impact**: 100% request failure rate for users accessing Orion LMS.
- **Incident Commander**: Saswat Bisi (On-Call DevOps Engineer)

---

## Timeline of Events
All timestamps are on July 7, 2026 (IST).

- **20:00:00** - A manual scaling command or automated script erroneously executed, patching the deployment replicas to 0:
  `kubectl scale deployment orion-lms-deployment --replicas=0 -n orion-prod`
- **20:01:00** - Ingress logs showed a massive spike in HTTP 503 (Service Unavailable) errors as no healthy backing pods were present.
- **20:02:00** - Prometheus metric check (`kube_deployment_status_replicas_available{deployment="orion-lms-deployment"} == 0`) evaluated to true.
- **20:02:30** - Prometheus triggered the `pod_count_zero` alert and dispatched it to Alertmanager.
- **20:02:45** - Alertmanager dispatched notifications to Slack `#devops-alerts` and triggered PagerDuty incident `#9823`.
- **20:03:30** - Saswat Bisi (On-Call Engineer) acknowledged the alert in PagerDuty and Slack.
- **20:04:00** - Triage began. The engineer confirmed the alert status and verified the replica count using:
  `kubectl get deployment orion-lms-deployment -n orion-prod` (Replicas showed 0/0).
- **20:05:00** - Followed the **Pod CrashLoopBackOff & Outage Restoration Runbook**:
  - Investigated events: `kubectl get events -n orion-prod --sort-by='.metadata.creationTimestamp'`
  - Confirmed no active CrashLoopBackOff, but the deployment was simply scaled down.
- **20:06:00** - Initiated restoration by scaling back to the target size:
  `kubectl scale deployment orion-lms-deployment --replicas=3 -n orion-prod`
- **20:07:30** - All 3 pods reached `Running` status and passed liveness/readiness health probes.
- **20:08:00** - Ingress metrics showed HTTP 200 responses restored. Service declared healthy.
- **20:10:00** - Prometheus alert automatically resolved.

---

## Root Cause Analysis
The outage was caused by a manual deployment patch executed directly against the production cluster API server by a non-production automation pipeline script that lacked namespace isolation checks. The script was intended to clean up dev workloads but scaled down the production deployment due to a hardcoded environment flag.

---

## Preventative Actions
To prevent a recurrence of this class of incident, the following security and operational gates are being implemented:

1. **Enable GitOps Self-Healing in ArgoCD**: Configure the `orion-lms-application` in ArgoCD with auto-pruning and self-healing enabled. This ensures that any manual changes or external script overrides to cluster replica counts are immediately reverted to the Git-declared state (e.g. 3 replicas).
2. **Restrict Access via Kubernetes RBAC**: Enforce strict Least Privilege access rules. Modify the CI/CD pipeline service account credentials to restrict write access on production namespace (`orion-prod`), allowing only the ArgoCD controller account to edit deployments.
3. **Upgrade CI/CD Pipelines**: Incorporate pipeline verification gates that check the target namespace environment dynamically before executing any destructive operations.
