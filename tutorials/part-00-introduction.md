# Part 0 - Introduction: How This Tutorial Series Works

> Status: Completed 1/15 | Active: Part 0 | Next: part-01-toolchain.md
> Program: From Container to Cluster - Docker & Kubernetes Mastery · Author: Sean Wong · Draft Edition

## The Target

By the end of this series you will ship the Ship Mart application - web, api, and database - from a Compose file on your laptop to a kind Kubernetes cluster governed by GitOps, with probes, resources, storage, RBAC, network policy, dashboards, and a canary-gated release path. Every part leaves the repository in a state the next part builds on, exactly like the workbook's Begin/End labs.

## The Concept

The series mirrors the main book's fourteen chapters as runnable steps. Where the book explains, the tutorial executes: each part states the target state, the concept that makes it work, the implementation as copy-runnable commands and files, and the verification you must actually satisfy before moving on. Read the book chapter first if you want the why; run this series if you want the do.

## Prerequisites and setup

A laptop with 4 GB free RAM, Docker Engine (or Podman with the docker alias), the program repository cloned, and the toolchain from part-01. No cloud account is needed anywhere in the series; kind provides the cluster from part-05 onward.

## Steps

### Step 1: Verify the repository

git clone the repo if you have not; ls tutorials/ shows part-00 through part-14; cat tutorials/part-00-introduction.md is this file.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 2: Pick your pace

Self-paced: two parts per week with the workbook's labs between them. Workshop: your trainer names the parts used live versus assigned as homework.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```

### Step 3: Set up the tracker

Open the portal's Mastery page and mark part-00 complete - the tracker remembers labs, quizzes, and rigor preference per chapter.

```
# Verification: run the command(s) above and satisfy the stated outcome before continuing.
```
