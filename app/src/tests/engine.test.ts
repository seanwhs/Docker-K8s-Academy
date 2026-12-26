// Engine and store tests - deterministic, no fixtures needed beyond specs.
import { describe, it, expect, beforeEach } from "vitest";
import { DeploymentSpec, runRollout, initialState, tick } from "../engine/rollout.js";
import { parseCpu, parseMemory, validateResources } from "../engine/resources.js";
import { createNodes, schedule, makePodRequest, NodeRuntime } from "../engine/scheduler.js";
import { reducer, initKubeLab, KubeLabState } from "../store.js";

const healthySpec: DeploymentSpec = {
  name: "web",
  replicas: 4,
  image: "web:1.4.2",
  newImage: "web:1.4.3",
  maxSurge: 1,
  maxUnavailable: 0,
  readinessTicks: 2,
  terminationTicks: 1,
  readyAfterStart: true,
};

describe("resources", () => {
  it("parses cpu millicores and cores", () => {
    expect(parseCpu("250m")).toEqual({ ok: true, millicores: 250 });
    expect(parseCpu("1.5")).toEqual({ ok: true, millicores: 1500 });
  });
  it("rejects invalid cpu", () => {
    expect(parseCpu("").ok).toBe(false);
    expect(parseCpu("abc").ok).toBe(false);
    expect(parseCpu("-5m").ok).toBe(false);
  });
  it("parses memory units", () => {
    expect(parseMemory("128Mi")).toEqual({ ok: true, bytes: 128 * 1024 ** 2 });
    expect(parseMemory("1Gi")).toEqual({ ok: true, bytes: 1024 ** 3 });
    expect(parseMemory("500M")).toEqual({ ok: true, bytes: 500 * 1000 ** 2 });
  });
  it("rejects unknown units", () => {
    expect(parseMemory("12Li").ok).toBe(false);
  });
  it("enforces limit >= request and warns on big gaps", () => {
    const bad = validateResources({ cpuRequest: "500m", cpuLimit: "100m", memRequest: "1Gi", memLimit: "512Mi" });
    expect(bad.ok).toBe(false);
    expect(bad.errors).toHaveLength(2);
    const warn = validateResources({ cpuRequest: "100m", cpuLimit: "800m", memRequest: "128Mi", memLimit: "1Gi" });
    expect(warn.ok).toBe(true);
    expect(warn.warnings.length).toBeGreaterThan(0);
  });
});

describe("rollout engine", () => {
  it("healthy rollout keeps availability at replicas with maxUnavailable 0", () => {
    const final = runRollout(healthySpec);
    expect(final.status).toBe("complete");
    expect(final.updatedReady).toBe(4);
    // availability never dipped below the floor at any recorded state transition
    let s = initialState(healthySpec);
    while (s.status === "in-progress") {
      s = tick(healthySpec, s);
      expect(s.available).toBeGreaterThanOrEqual(healthySpec.replicas - healthySpec.maxUnavailable);
      expect(s.pods.length).toBeLessThanOrEqual(healthySpec.replicas + healthySpec.maxSurge);
    }
  });
  it("replaces every old pod with the new image", () => {
    const final = runRollout(healthySpec);
    expect(final.pods.every(p => p.generation === 1)).toBe(true);
    expect(final.oldRemaining).toBe(0);
  });
  it("a broken image stalls instead of completing", () => {
    const final = runRollout({ ...healthySpec, readyAfterStart: false });
    expect(final.status).toBe("stalled");
    expect(final.updatedReady).toBe(0);
    expect(final.events.some(e => e.kind === "stall")).toBe(true);
  });
  it("aggressive strategy (maxUnavailable 2) can dip availability to the floor", () => {
    const spec = { ...healthySpec, maxSurge: 0, maxUnavailable: 2, readinessTicks: 1 };
    let s = initialState(spec);
    const seen: number[] = [];
    while (s.status === "in-progress") {
      s = tick(spec, s);
      seen.push(s.available);
    }
    expect(s.status).toBe("complete");
    expect(Math.min(...seen)).toBeLessThan(healthySpec.replicas);
  });
  it("tick after complete is a no-op (idempotent)", () => {
    const final = runRollout(healthySpec);
    expect(tick(healthySpec, final)).toBe(final);
  });
  it("events narrate the choreography in order", () => {
    const final = runRollout(healthySpec);
    const kinds = final.events.map(e => e.kind);
    expect(kinds[0]).toBe("create");
    expect(kinds).toContain("ready");
    expect(kinds).toContain("kill");
    expect(kinds[kinds.length - 1]).toBe("complete");
  });
});

describe("scheduler", () => {
  let nodes: NodeRuntime[];
  beforeEach(() => {
    nodes = createNodes([
      { name: "node-a", cpuMillicores: 1000, memoryBytes: 2 * 1024 ** 3, labels: { disktype: "ssd" } },
      { name: "node-b", cpuMillicores: 1000, memoryBytes: 2 * 1024 ** 3, labels: { disktype: "hdd" } },
    ]);
  });
  it("places pods by first-fit and reserves capacity", () => {
    const pod = makePodRequest("p1", "250m", "512Mi") as Exclude<ReturnType<typeof makePodRequest>, { error: string }>;
    const placements = schedule(nodes, [pod]);
    expect(placements[0].nodeName).toBe("node-a");
    expect(nodes[0].usedCpu).toBe(250);
  });
  it("respects nodeSelector", () => {
    const pod = makePodRequest("p2", "100m", "128Mi", { key: "disktype", value: "hdd" }) as Exclude<ReturnType<typeof makePodRequest>, { error: string }>;
    const placements = schedule(nodes, [pod]);
    expect(placements[0].nodeName).toBe("node-b");
  });
  it("reports Pending with a reason when nothing fits", () => {
    const pod = makePodRequest("big", "5000m", "128Mi") as Exclude<ReturnType<typeof makePodRequest>, { error: string }>;
    const placements = schedule(nodes, [pod]);
    expect(placements[0].nodeName).toBeNull();
    expect(placements[0].reason).toContain("Pending");
  });
  it("propagates parse errors", () => {
    expect(makePodRequest("bad", "notacpu", "128Mi")).toEqual({ error: "invalid cpu value: notacpu" });
  });
});

describe("store integration", () => {
  it("runs a scenario end to end through the reducer", () => {
    let s: KubeLabState = initKubeLab();
    s = reducer(s, { type: "setReplicas", replicas: 3 });
    for (let i = 0; i < 100 && s.state.status === "in-progress"; i++) s = reducer(s, { type: "step" });
    expect(s.state.status).toBe("complete");
    expect(s.state.replicas).toBe(3);
  });
  it("broken scenario reaches stalled and rollback swaps the images", () => {
    let s: KubeLabState = initKubeLab();
    s = reducer(s, { type: "setScenario", scenario: "broken" });
    s = reducer(s, { type: "runAll" });
    expect(s.state.status).toBe("stalled");
    const before = { old: s.spec.image, next: s.spec.newImage };
    s = reducer(s, { type: "rollback" });
    expect(s.spec.image).toBe(before.next);
    expect(s.spec.newImage).toBe(before.old);
    expect(s.state.status).toBe("in-progress");
  });
  it("resource edits update validation and reset restores defaults", () => {
    let s: KubeLabState = initKubeLab();
    s = reducer(s, { type: "setResource", field: "cpuLimit", value: "10m" });
    expect(s.validation.ok).toBe(false);
    s = reducer(s, { type: "reset" });
    expect(s.validation.ok).toBe(true);
    expect(s.scenario).toBe("healthy");
  });
});
