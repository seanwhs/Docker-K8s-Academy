# Part 12 - Placement, RBAC, and Network Policy

> Status: Completed 13/15 | Active: Part 12 | Next: part-13-observability.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

Scheduling steered by labels, taints, and anti-affinity; a least-privilege deployer identity with a verified can-i matrix; and the namespace closed by default-deny plus explicit allows.

## The Concept

The scheduler filters then scores - your labels, affinity, taints, and tolerations bias it honestly. RBAC grants verbs on resources to subjects, smallest-first, namespace-scoped. NetworkPolicies close the flat pod network, and require an enforcing CNI.

## Watch out

Starting from cluster-admin and trimming later never happens - grant smallest-first. NetworkPolicy objects without an enforcing CNI are decoration.

## Steps

### Step 1: Placement trio

Label a node; nodeSelector lands a pod there; taint evicts it; toleration returns it - capture all three Events.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Anti-affinity

Three replicas spread across nodes via podAntiAffinity on hostname.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: RBAC build

Book Listing 12.2 (deployer SA, Role, RoleBinding); verify five-plus can-i checks and record the matrix.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Prove the boundary

Run a pod as the deployer SA; attempt a denied call from inside; capture the 403.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: Close the namespace

Default-deny ingress; observe the timeout; add explicit allows; verify web cannot reach db (timeout, not refused).

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Worksheet first

Complete Workbook Worksheet A before applying the YAML - the drawing is the design.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
