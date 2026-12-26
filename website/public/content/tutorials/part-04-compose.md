# Part 4 - Networks and Compose

> Status: Completed 5/15 | Active: Part 4 | Next: part-05-first-cluster.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

The three-tier Ship Mart stack (web, api, db) defined in compose.yaml with two networks, a health-gated startup, file-mounted secrets, and a smoke script.

## The Concept

User-defined networks give container-to-container DNS and tier isolation; Compose encodes the whole stack as reviewable code. depends_on with condition: service_healthy is the only form that waits for readiness.

## Watch out

docker compose down keeps named volumes; down -v destroys them - know which you are running. Secrets belong in mounted files, not environment blocks in the YAML.

## Steps

### Step 1: Feel the topology raw

docker network create frontend && docker network create backend; attach db to backend, api to both, web to frontend; prove web cannot reach db.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Convert to compose.yaml

Book Listing 4.2 is the reference; the network assignments must reproduce your raw matrix.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Gate the startup

Add the pg_isready healthcheck and depends_on: db: { condition: service_healthy }; delay the db and prove api waits.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 4: Move the password

POSTGRES_PASSWORD_FILE from a Compose secret; prove absence from compose.yaml and docker inspect, presence at /run/secrets/.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 5: Smoke it

scripts/smoke.sh: docker compose up -d --wait && curl -fsS http://localhost:8080/healthz.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 6: Learn the difference

Run down then down -v on disposable data and record precisely what each destroyed.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
