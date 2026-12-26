# Part 3 - Running Containers Well: Ports, Volumes, Limits

> Status: Completed 4/15 | Active: Part 3 | Next: part-04-compose.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

The one-laptop test bench: database with a named volume and memory ceiling, app with bind-mounted live reload, nginx front on localhost - plus proof that you can break it and diagnose it.

## The Concept

Runtime flags are contracts: restart policies supervise processes, published ports create host-level reachability, volumes own data that outlives containers, and -m is a ceiling the kernel enforces with SIGKILL (exit 137).

## Watch out

The live-reload trick needs the anonymous volume on /app/node_modules to hide the host's dependencies. A limit set near the average, not the peak, dies exactly when traffic arrives.

## Steps

### Step 1: Start the database

docker run -d --name bench-db -v benchpg:/var/lib/postgresql/data -m 1g postgres:16-alpine

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Start the app

docker run -d --name bench-api -p 3000:3000 -v "$PWD/src":/app/src -v /app/node_modules node:22-alpine npm run dev

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Prove live reload

Edit a source string; curl shows the change with no restart. Then change an env var and prove it needs docker restart.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Break it

Restart with -m 64m and run the lab's load line; docker inspect --format '{{.State.OOMKilled}} {{.State.ExitCode}}' prints true 137.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: Prove durability

Create a row, docker rm -f bench-db, re-run the same command - the row survives because benchpg outlived the container.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Rebuild from notes

Tear everything down and rebuild from your notes in under five minutes.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
