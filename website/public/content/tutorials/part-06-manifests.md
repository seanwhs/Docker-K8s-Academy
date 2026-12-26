# Part 6 - Manifests, Namespaces, and the API

> Status: Completed 7/15 | Active: Part 6 | Next: part-07-pods-probes.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

Workloads created from version-controlled manifests in dev and prod namespaces, with the flight-recorder habit (describe + Events) demonstrated on healthy and broken pods.

## The Concept

Declarative manifests are the deliverable: reviewable, diffable, rollbackable. The API server is the single front door; Events narrate every component's interaction with your pod.

## Watch out

Namespaces must exist before pods reference them. Label selectors are case-sensitive exact matches.

## Steps

### Step 1: Write pod-once.yaml

Book Listing 7.1: init container, resources, labels; kubectl apply -f manifests/pod-once.yaml.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Prove the init container

kubectl describe pod pod-once shows init completed; kubectl logs pod-once -c bootstrap.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Namespaces via manifests

dev and prod Namespace YAMLs; deploy one pod into each; kubectl get pods -A.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Read the recorder

describe a pod; annotate each Events line with the component that produced it.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: Declarative discipline

Delete the pod and recreate it from the manifest only; note the contrast with imperative recreation.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Selector drill

Label pods with app=web and app=WEB; kubectl get pods -l app=web returns exactly the lowercase pair.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
