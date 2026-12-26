# Part 8 - Deployments, Rollouts, and Rollback

> Status: Completed 9/15 | Active: Part 8 | Next: part-09-services.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

A production-shaped Deployment driven through scale, rolling update, a deliberately broken release, a timed rollback, and a canary ratio experiment - every revision annotated with a change-cause.

## The Concept

Deployment owns strategy and history, ReplicaSet owns count, pods own work. Changing the template creates a new ReplicaSet; old ReplicaSets are retained rollback revisions. maxSurge/maxUnavailable encode the availability contract that readiness probes enforce pod by pod.

## Watch out

A missing readiness probe makes broken releases report success. And if a GitOps controller manages the Deployment, scale by manifest - or the controller will fight your kubectl scale.

## Steps

### Step 1: Baseline

Apply book Listing 8.1 (replicas 4, maxSurge 1, maxUnavailable 0, readiness probe); kubectl get rs shows 4/4.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Scale declaratively

Edit replicas 4→6→4; the same ReplicaSet changes count, not hash.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Rolling update

kubectl set image with a change-cause annotation; kubectl rollout status; capture kubectl get pods -l app=web -w churn.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Broken release drill

Deploy web-v3-broken; rollout stalls; rehearse: get pods, rollout status, rollout undo, verify, annotate the aborted revision. Target: under five minutes.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: Blue-green

web-green Deployment beside web-blue sharing the Service selector; flip by scaling; flip back.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Canary ratio

3×v1 + 1×v2 under one Service; a 40-curl sample lands roughly 10 on v2.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
