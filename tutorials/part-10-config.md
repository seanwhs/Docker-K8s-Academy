# Part 10 - ConfigMaps, Secrets, and Right-Sizing

> Status: Completed 11/15 | Active: Part 10 | Next: part-11-storage.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

Configuration injected both ways (env and mounted file), rotated without downtime; a Secret mounted as a file with RBAC proof; and requests/limits set from measured numbers with throttle/OOM evidence.

## The Concept

Env vars freeze at container start; file mounts refresh in place but the app must reload. Requests are scheduler promises, limits runtime ceilings - CPU throttles, memory OOM-kills. base64 is not encryption; RBAC and secret managers are the controls.

## Watch out

Sizing from the average kills services at the peak; size from measured p99 with headroom, then re-run load to prove it.

## Steps

### Step 1: Inject both ways

Book Listing 10.1: LOG_LEVEL as env, settings.yaml as mounted file; prove each inside the container.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Rotate without downtime

Edit the ConfigMap's file value; wait ~60s; trigger the reload endpoint; RESTARTS unchanged.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Contrast env

Change the env value; pods keep the old until kubectl rollout restart; document why.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Secret discipline

db-credentials mounted at /run/secrets/; absent from events; kubectl auth can-i --as an unauthorised SA returns no.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: Measure and set

kubectl top under load; request = p50+20%, limit = p99+30%; halve the limits and capture throttling/OOM.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Quota drill

ResourceQuota pods: 2 in a sandbox; the third pod's Events say exceeded quota.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
