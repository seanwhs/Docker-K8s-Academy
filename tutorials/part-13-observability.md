# Part 13 - Observability: Probes to PromQL

> Status: Completed 14/15 | Active: Part 13 | Next: part-14-capstone.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

The FOSS stack running (kube-prometheus-stack), Ship Mart's api scraped, a three-panel dashboard, one symptom-based alert actually fired, and the diagnosis loop narrated on debugging challenge D1.

## The Concept

Prometheus scrapes, PromQL queries, Grafana renders, Alertmanager pages - on user-visible symptoms, not causes. Events and describe narrate the platform's own decisions; logs (structured, with correlation IDs) tell the application's story.

## Watch out

Cause-based alerts (CPU percent) page you for healthy systems and breed alarm fatigue; page on error rate and latency instead.

## Steps

### Step 1: Verify the stack

kubectl get pods -n monitoring; port-forward Grafana; the platform dashboards render data.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Instrument

ServiceMonitor selecting the api; the target shows UP in Prometheus.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Dashboard

Rate, 5xx ratio, and memory-vs-limit panels; screenshot under load.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Fire an alert

5xx ratio > 1% for 5m; drive 5xx with the load script; capture the firing state and the notification.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: Narrate D1

The Chapter 13 loop with commands and evidence at every step: scope, narrate, localize, correlate, fix, verify.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Structured logs

JSON lines with corr_id; one grep reconstructs a checkout across pods.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
