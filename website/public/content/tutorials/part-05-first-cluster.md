# Part 5 - Your First Cluster with kind

> Status: Completed 6/15 | Active: Part 5 | Next: part-06-manifests.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

A disposable Kubernetes cluster on your laptop, a component-level survey of what runs on it, and the clean-slate routine you will use between parts.

## The Concept

kind runs control plane and nodes as Docker containers - a real Kubernetes API with nothing at stake. The cluster's own pods (etcd, API server, scheduler, controllers, CoreDNS, kube-proxy) are your first guided tour of Chapter 6.

## Watch out

kubectl can talk to many clusters: check kubectl config get-contexts and select the kind-learning context. Images must be loaded into kind (kind load docker-image) before pods can use them.

## Steps

### Step 1: Install

kind (pinned per README) and kubectl 1.31.x; verify versions.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Create

kind create cluster --name learning --image kindest/node:v1.31.1; kubectl get nodes -o wide shows Ready.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Survey

kubectl get pods -A; name each platform pod and its Chapter 6 job; kubectl api-resources --namespaced=true | head -30.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: First workload

kubectl create deployment hello --image=registry.k8s.io/pause:3.10; kubectl get pods; kubectl delete deployment hello.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: Learn recovery

Stop the Docker daemon, observe kubectl behaviour, restart it, watch the node return to Ready.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Write the routine

Your clean-slate trio: kind delete / kind create / kubectl get nodes.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
