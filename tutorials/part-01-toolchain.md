# Part 1 - Toolchain and Your First Container

> Status: Completed 2/15 | Active: Part 1 | Next: part-02-images.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

A verified container toolchain and a running nginx you started deliberately, inspected, and retired cleanly - the muscle memory every later part depends on.

## The Concept

A container is an isolated Linux process (namespaces, cgroups, layered filesystem). The four flags you will use today - detach, name, publish-to-localhost, restart policy - are contracts you set with the engine rather than defaults you inherit.

## Watch out

On Apple Silicon, amd64-only images will warn about platform mismatch; note it and move on - part-02 fixes it with buildx. If the daemon is not running, docker commands hang: start the service first.

## Steps

### Step 1: Install and verify

Install Docker Engine (or Desktop) per the README's pinned versions; docker version must print client and server.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Run with deliberate flags

docker run -d --name web -p 127.0.0.1:8080:80 --restart=unless-stopped nginx:1.27-alpine

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Prove it

curl -I http://127.0.0.1:8080 returns 200; docker inspect web shows the restart policy and the localhost-only binding.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Look inside

docker logs web; docker exec -it web sh then cat /etc/os-release.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: Retire

docker stop web && docker rm web; docker ps -a shows nothing left.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Tracker

Mark Lab 1 and this part complete in the portal.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
