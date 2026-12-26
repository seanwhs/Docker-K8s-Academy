// Deterministic rollout engine (KubeLab). Simulates a Deployment's rolling
// update the way Chapter 8 teaches: maxSurge/maxUnavailable under readiness
// control, tick by tick. Pure functions, no I/O, no randomness - fully testable.
export interface DeploymentSpec {
  name: string;
  replicas: number;
  image: string;
  newImage: string;
  maxSurge: number;
  maxUnavailable: number;
  readinessTicks: number;
  terminationTicks: number;
  readyAfterStart: boolean; // false simulates a broken image / failing readiness
}

export type PodPhase = "Running" | "Ready" | "Terminating";

export interface Pod {
  id: string;
  generation: 0 | 1; // 0 = old image, 1 = new image
  phase: PodPhase;
  age: number; // ticks in current phase
}

export interface RolloutEvent {
  tick: number;
  kind: "create" | "ready" | "kill" | "deleted" | "stall" | "complete";
  message: string;
}

export interface RolloutState {
  tick: number;
  pods: Pod[];
  oldImage: string;
  newImage: string;
  replicas: number;
  status: "in-progress" | "complete" | "stalled";
  updatedReady: number;
  oldRemaining: number;
  available: number; // Ready pods
  events: RolloutEvent[];
}

export function initialState(spec: DeploymentSpec): RolloutState {
  const pods: Pod[] = [];
  for (let i = 0; i < spec.replicas; i++) {
    pods.push({ id: `${spec.name}-old-${i + 1}`, generation: 0, phase: "Ready", age: 0 });
  }
  return {
    tick: 0,
    pods,
    oldImage: spec.image,
    newImage: spec.newImage,
    replicas: spec.replicas,
    status: "in-progress",
    updatedReady: 0,
    oldRemaining: spec.replicas,
    available: spec.replicas,
    events: [{ tick: 0, kind: "create", message: `rollout started: ${spec.image} -> ${spec.newImage}` }],
  };
}

const newReady = (pods: Pod[]) => pods.filter(p => p.generation === 1 && p.phase === "Ready").length;
const allReady = (pods: Pod[]) => pods.filter(p => p.phase === "Ready").length;
const oldAlive = (pods: Pod[]) => pods.filter(p => p.generation === 0 && p.phase !== "Terminating").length;

export function tick(spec: DeploymentSpec, state: RolloutState): RolloutState {
  if (state.status === "complete") return state;
  const t = state.tick + 1;
  const events: RolloutEvent[] = [];
  let pods: Pod[] = state.pods.map(p => ({ ...p, age: p.age + 1 }));

  // 1. remove fully terminated pods
  const removed = pods.filter(p => p.phase === "Terminating" && p.age >= spec.terminationTicks);
  for (const p of removed) events.push({ tick: t, kind: "deleted", message: `pod ${p.id} deleted` });
  pods = pods.filter(p => !(p.phase === "Terminating" && p.age >= spec.terminationTicks));

  // 2. readiness progression (new pods only)
  for (const p of pods) {
    if (p.generation === 1 && p.phase === "Running" && p.age >= spec.readinessTicks) {
      if (spec.readyAfterStart) {
        p.phase = "Ready";
        p.age = 0;
        events.push({ tick: t, kind: "ready", message: `pod ${p.id} is Ready` });
      } else {
        p.age = 0; // crash: restart under backoff (CrashLoopBackOff flavour)
        events.push({ tick: t, kind: "stall", message: `pod ${p.id} failed readiness; restart queued (CrashLoopBackOff)` });
      }
    }
  }

  // 3. create at most one new pod per tick, subject to maxSurge
  const alive = pods.filter(p => p.phase !== "Terminating");
  const surgeHeadroom = spec.replicas + spec.maxSurge - alive.length;
  const newPodsSoFar = alive.filter(p => p.generation === 1).length;
  if (surgeHeadroom > 0 && newPodsSoFar < spec.replicas) {
    const pod: Pod = { id: `${spec.name}-new-${t}`, generation: 1, phase: "Running", age: 0 };
    pods.push(pod);
    events.push({ tick: t, kind: "create", message: `created pod ${pod.id} (${spec.newImage})` });
  }

  // 4. retire old pods only while availability floor is respected
  //    floor = replicas - maxUnavailable; killing one Ready pod reduces available by 1.
  //    With maxUnavailable > 0 old pods may be killed before any new pod is Ready
  //    (standard Kubernetes behaviour); with 0, a new pod must go Ready first.
  const readyNow = allReady(pods);
  const floor = spec.replicas - spec.maxUnavailable;
  if (readyNow > floor) {
    const victim = pods.find(p => p.generation === 0 && p.phase === "Ready");
    if (victim) {
      victim.phase = "Terminating";
      victim.age = 0;
      events.push({ tick: t, kind: "kill", message: `terminating pod ${victim.id} (${spec.image})` });
    }
  }

  // 5. status
  const status: RolloutState["status"] =
    newReady(pods) >= spec.replicas && oldAlive(pods) === 0 && pods.every(p => p.generation === 1)
      ? "complete"
      : !spec.readyAfterStart && newReady(pods) === 0 && t > spec.readinessTicks * 2 + 2
        ? "stalled"
        : "in-progress";

  const next: RolloutState = {
    tick: t,
    pods,
    oldImage: spec.image,
    newImage: spec.newImage,
    replicas: spec.replicas,
    status,
    updatedReady: newReady(pods),
    oldRemaining: oldAlive(pods),
    available: allReady(pods),
    events: [...state.events, ...events],
  };
  if (status === "complete") {
    next.events.push({ tick: t, kind: "complete", message: "rollout complete: all pods Ready on the new image" });
  }
  return next;
}

export function runRollout(spec: DeploymentSpec, maxTicks = 120): RolloutState {
  let state = initialState(spec);
  while (state.status === "in-progress" && state.tick < maxTicks) {
    state = tick(spec, state);
  }
  return state;
}
