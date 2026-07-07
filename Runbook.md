# DevOps Incident Response Runbook

This runbook outlines the operational escalation pathways and troubleshooting playbooks for the application.

## 1. Escalation Pathways
If an automated alert fires and is not resolved within the specified SLA, or if the remediation protocol fails to restore the system to a healthy state, escalate according to the following levels:

- **Level 1 Support**: DevOps Operations On-Call Team (Slack: #devops-alerts, Email: devops-oncall@company.com)
- **Level 2 Escalation**: Infrastructure Platform Lead (PagerDuty integration)
- **Level 3 Escalation**: VP of Engineering / CTO (Emergency phone call)

---

## 2. Alert Playbooks

### Playbook 1: K8sPodCpuUtilizationHigh
- **Severity**: High (Critical if production namespaces are impacted)
- **Trigger Rule**: Container CPU usage exceeds 85% for more than 5 minutes.
- **Remediation Protocol**:
  1. Identify the impacted pod(s): `kubectl get pods -n orion-prod -o wide`
  2. Inspect container resource consumption: `kubectl top pod -n orion-prod`
  3. Inspect container logs for excessive compute tasks or infinite loops: `kubectl logs -n orion-prod -l app=orion-app --tail=200`
  4. Temporarily scale the deployment to distribute the load: `kubectl scale deployment orion-lms-deployment --replicas=4 -n orion-prod`
  5. Coordinate with development teams to analyze CPU profiling and schedule a bug fix.

### Playbook 2: HTTP5xxHighErrorRate
- **Severity**: Critical
- **Trigger Rule**: HTTP 5xx error rate is greater than 5% of total requests over a 2-minute duration.
- **Remediation Protocol**:
  1. Fetch ingress or API gateway traffic logs: `kubectl logs -n ingress-nginx deployment/ingress-nginx-controller`
  2. Check downstream service connectivity and database health: `kubectl exec -it <pod-name> -n orion-prod -- pg_isready`
  3. Verify if a recent deployment caused regression: check GitOps / ArgoCD deployment history.
  4. If a regression is found, roll back the deployment via GitOps: revert the commit in the configuration repository or use ArgoCD rollback.
  5. If database connection pools are exhausted, scale up database parameters or execute a restart of the app container to clear connections.

### Playbook 3: PodCrashLoopBackOff
- **Severity**: High
- **Trigger Rule**: Pod status displays `CrashLoopBackOff` or has restarted more than 5 times in 10 minutes.
- **Remediation Protocol**:
  1. Get details of the failing pod: `kubectl describe pod <pod-name> -n orion-prod`
  2. Look for the `Exit Code` and `Last State` reasoning (e.g., OOMKilled, error code 1, etc.).
  3. Retrieve current or previous container logs:
     - Current logs: `kubectl logs <pod-name> -n orion-prod`
     - Previous run logs: `kubectl logs <pod-name> -n orion-prod --previous`
  4. Common Causes & Fixes:
     - **OOMKilled**: Adjust CPU/Memory limit values in the deployment configuration file.
     - **Config Error**: Verify environment variables, Secrets, and ConfigMaps are present.
     - **Port Conflict**: Check if application port is already in use by another service.
  5. Re-apply configurations or trigger a rollout restart to verify resolution: `kubectl rollout restart deployment/orion-lms-deployment -n orion-prod`

### Playbook 4: HpaAtMaxCapacity
- **Severity**: Warning / Medium
- **Trigger Rule**: Horizontal Pod Autoscaler reaches maximum configured replica count (`maxReplicas`) and resource utilization remains high.
- **Remediation Protocol**:
  1. Inspect the HPA status and target metrics: `kubectl describe hpa/orion-app-hpa -n orion-prod`
  2. Confirm if the current traffic volume justifies the max capacity (check Grafana/Prometheus traffic volume dashboard).
  3. Inspect application logs for performance bottlenecks or database locks.
  4. If traffic is legitimate and system performance is degrades, increase the `maxReplicas` threshold temporarily:
     - Edit HPA definition: `kubectl patch hpa orion-app-hpa -n orion-prod -p '{"spec":{"maxReplicas":8}}'`
  5. Coordinate with infrastructure teams to verify if the cluster has enough node capacity to schedule additional pods.
