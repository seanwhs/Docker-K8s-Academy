# Part 9 - Services, DNS, and Ingress

> Status: Completed 10/15 | Active: Part 9 | Next: part-10-config.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

Traffic reaching Ship Mart's web tier through a ClusterIP Service and an Ingress with TLS-shaped config - after you personally break and fix four hops along the path.

## The Concept

A Service is a stable VIP plus selector; kube-proxy programs each node to steer VIP traffic to Ready pods; Endpoints is the live pod set. Ingress objects are inert rules honored by an installed controller.

## Watch out

Endpoints healthy does not mean traffic flows (wrong targetPort still refuses). And the ingress controller must exist for Ingress rules to do anything at all.

## Steps

### Step 1: Wire the Service

Book Listing 9.1; kubectl get endpoints web lists your pods; curl http://web.releases.svc.cluster.local from a temp pod.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Break the selector

One character off; endpoints → none; describe; fix; endpoints repopulate.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Break readiness

Probe port mismatch; Ready 0/1; endpoints empty; 502 through Ingress versus refused via ClusterIP - capture both.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Wrong targetPort

Publish 80→9999; endpoints populated but connection refused; the subtle lesson recorded.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: DNS routine

nslookup web, web.releases.svc.cluster.local, and a bogus name from the curl pod; note the resolver IP.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Ingress cycle

Adapt book Listing 9.2 with a nip.io host; 200 through the controller; break the path for a controller-issued 404; restore.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
