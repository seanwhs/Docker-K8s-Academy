# Part 2 - Images, Layers, and Caching

> Status: Completed 3/15 | Active: Part 2 | Next: part-03-runtime.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

A cache-friendly, multi-stage Dockerfile whose final image is at least five times smaller than the deliberately bad baseline, plus an audit trail (history, inspect, scan) for it.

## The Concept

Each instruction is a layer cached by content; order instructions from least to most frequently changing. Layers are permanent - a deleted secret in a later layer still ships. Multi-stage builds move build tooling out of the final image.

## Watch out

COPY . . as the first line invalidates everything on every build. And :latest is a mutable label - pin tags or digests from the start.

## Steps

### Step 1: Baseline the bad build

docker build -f bad.Dockerfile -t api:bad .; docker history api:bad; record size. Change one source line, rebuild, watch the dependency layer re-run.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Write the good Dockerfile

Pinned slim base, manifests copied first, install, then source, USER appuser, exec-form CMD (see book Listing 2.1).

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Prove the cache

Rebuild after the same source change: dependency steps print CACHED.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Multi-stage

Build stage compiles; final stage copies only the artefact (book Listing 2.2). Record the new size.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: Audit

docker history --no-trunc; docker image inspect (architecture, USER); trivy image api:good - record the top three findings and the base bump that clears them.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Ignore the junk

Create .dockerignore (.git, tests, data); rebuild and compare the context size in the output.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
