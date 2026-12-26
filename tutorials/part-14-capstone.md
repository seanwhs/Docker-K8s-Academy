# Part 14 - Capstone: Pipeline, GitOps, Canary, and the Readiness Review

> Status: Completed 15/15 | Active: Part 14 | Next: capstone review + readiness sign-off
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

Ship Mart delivered end to end: six-stage CI pipeline, Argo CD GitOps with drift-healing proof, a metrics-gated canary with auto-abort, and a production readiness review with a complete evidence pack and runbook.

## The Concept

Build once, promote the digest; git is the source of truth and the controller reconciles it; progressive delivery gates exposure on metrics; the readiness checklist (book Table 14.1) is the exam.

## Watch out

The pipeline is the starting line, not the finish: dependency updates, base-image CVE rebuilds, and secret rotations are recurring work - budget them or rediscover them at 3 a.m.

## Steps

### Step 1: Pipeline

Build (multi-stage), test (Compose), scan (Trivy, fail on critical), push (digest), deploy (apply), verify (rollout + smoke) - record each pass condition.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: GitOps

Argo CD watches the capstone repo's staging overlay; Synced and Healthy screenshot.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Drift drill

Hand-scale to 7; watch OutOfSync; watch it heal to 3; capture both states.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Rollback drill

git revert the image-bump commit; Argo rolls the cluster back; rollout history confirms.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: Canary

Argo Rollouts: 5%→25%→100% with a Prometheus error-rate gate; good release promotes; broken release auto-aborts; keep the step ledger.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Readiness review

Evidence for every Table 14.1 row, honest gap log, re-run restore drill, one-page runbook, peer review, ten-minute walkthrough.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

## Where to go after the capstone

The readiness review you just completed is the program's final deliverable: evidence pack, gap log, rehearsed restore, and the one-page runbook. Keep the runbook alive - it is the artefact that outlives the course. Next stops on the FOSS path: CKS-oriented security depth, progressive-delivery controllers, and platform engineering (Helm, Kustomize, operators); the repository's README curates the list.
