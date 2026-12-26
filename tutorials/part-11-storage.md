# Part 11 - Storage and StatefulSets

> Status: Completed 12/15 | Active: Part 11 | Next: part-12-governance.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

Ship Mart's database with durable storage (PVC), a sacrificial reclaim-policy drill, a three-replica StatefulSet with stable identity, and a rehearsed backup/restore with timing.

## The Concept

PV/PVC/StorageClass separate supply, demand, and provisioners; reclaim policy (Delete/Retain) decides the afterlife of volumes; StatefulSets trade cattle flexibility for stable names, DNS, and per-replica volumes.

## Watch out

Deleting a PVC under a Delete policy destroys the bytes. RWO volumes are zone-bound - plan co-location before the rescheduling surprise.

## Steps

### Step 1: Durable attach

PVC 10Gi on the database; delete the pod; the replacement finds its data.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Reclaim drill

scratch-pvc with data; delete it; the PV vanishes under Delete; write the Retain contrast sentence.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: StatefulSet

Three replicas with volumeClaimTemplates and a headless Service; watch ordered startup db-0→2.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Identity proof

Resolve db-0.db.headless; delete db-1; it returns with the same name and its volume.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: Backup and restore

pg_dump from db-0, kubectl cp out, restore into a fresh PVC, verify row counts; record elapsed time - this is the runbook entry.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Zone lesson

Two written sentences on what an RWO volume means when nodes span zones.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
