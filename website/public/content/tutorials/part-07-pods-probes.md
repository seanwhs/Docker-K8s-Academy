# Part 7 - Pods and Probes: Five Failure Modes

> Status: Completed 8/15 | Active: Part 7 | Next: part-08-deployments.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

A probe-wired service that you personally walk through ImagePullBackOff, empty-endpoints readiness failure, CrashLoopBackOff, OOM kill, and graceful termination - with evidence captured for each.

## The Concept

Probes are health contracts: liveness restarts, readiness routes, startup defers. Termination is a two-clock handshake: SIGTERM with grace period, endpoint removal in parallel.

## Watch out

A readiness probe that checks a dependency turns the dependency's outage into your outage; a liveness probe on an expensive endpoint causes restart storms under load. Choose the question before the endpoint.

## Steps

### Step 1: Healthy baseline

Deploy samples/probe-lab with correct probes; Ready 1/1; endpoints populated; curl 200 through the Service.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: ImagePullBackOff

Typo a tag; capture describe Events; fix.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Readiness failure

Make /readyz return 500; pod Running but 0/1; kubectl get endpoints empty; fix; endpoints repopulate.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Liveness failure

Make /healthz return 500; RESTARTS climbs; kubectl logs --previous captures the killed instance.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: OOM kill

limits.memory: 32Mi plus the allocate endpoint; describe shows OOMKilled; exit 137.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Graceful termination

preStop sleep plus signal handler; kubectl delete pod; capture the clean shutdown log.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
