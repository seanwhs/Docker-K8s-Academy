// KubeLab store: a small reducer wiring the deterministic engine to the UI.
import { useReducer } from "react";
import { DeploymentSpec, RolloutState, initialState, tick, runRollout } from "./engine/rollout.js";
import { Resources, validateResources, ResourceValidation } from "./engine/resources.js";

export interface KubeLabState {
  spec: DeploymentSpec;
  resources: Resources;
  validation: ResourceValidation;
  state: RolloutState;
  scenario: string;
}

export type Action =
  | { type: "setScenario"; scenario: string }
  | { type: "setReplicas"; replicas: number }
  | { type: "setStrategy"; maxSurge: number; maxUnavailable: number }
  | { type: "setReadinessTicks"; ticks: number }
  | { type: "setReadyAfterStart"; ready: boolean }
  | { type: "setResource"; field: keyof Resources; value: string }
  | { type: "step" }
  | { type: "runAll" }
  | { type: "rollback" }
  | { type: "reset" };

export const SCENARIOS: Record<string, Partial<DeploymentSpec> & { label: string; description: string }> = {
  healthy: {
    label: "Healthy rolling update",
    description: "readinessTicks 2, maxSurge 1, maxUnavailable 0 - the Chapter 8 zero-downtime contract.",
    readyAfterStart: true,
    readinessTicks: 2,
    maxSurge: 1,
    maxUnavailable: 0,
  },
  broken: {
    label: "Broken image (CrashLoopBackOff)",
    description: "The new image fails readiness forever - the rollout stalls and must be undone.",
    readyAfterStart: false,
    readinessTicks: 2,
    maxSurge: 1,
    maxUnavailable: 0,
  },
  aggressive: {
    label: "Aggressive strategy",
    description: "maxUnavailable 2: faster, but availability dips during the rollout.",
    readyAfterStart: true,
    readinessTicks: 1,
    maxSurge: 0,
    maxUnavailable: 2,
  },
};

export const DEFAULT_SPEC: DeploymentSpec = {
  name: "web",
  replicas: 4,
  image: "registry.example.com/web:1.4.2",
  newImage: "registry.example.com/web:1.4.3",
  maxSurge: 1,
  maxUnavailable: 0,
  readinessTicks: 2,
  terminationTicks: 1,
  readyAfterStart: true,
};

export const DEFAULT_RESOURCES: Resources = {
  cpuRequest: "100m",
  cpuLimit: "250m",
  memRequest: "128Mi",
  memLimit: "256Mi",
};

export function initKubeLab(): KubeLabState {
  return {
    spec: { ...DEFAULT_SPEC },
    resources: { ...DEFAULT_RESOURCES },
    validation: validateResources(DEFAULT_RESOURCES),
    state: initialState(DEFAULT_SPEC),
    scenario: "healthy",
  };
}

export function reducer(state: KubeLabState, action: Action): KubeLabState {
  switch (action.type) {
    case "setScenario": {
      const preset = SCENARIOS[action.scenario];
      if (!preset) return state;
      const spec: DeploymentSpec = {
        ...state.spec,
        readyAfterStart: preset.readyAfterStart ?? true,
        readinessTicks: preset.readinessTicks ?? state.spec.readinessTicks,
        maxSurge: preset.maxSurge ?? state.spec.maxSurge,
        maxUnavailable: preset.maxUnavailable ?? state.spec.maxUnavailable,
      };
      return { ...state, scenario: action.scenario, spec, state: initialState(spec) };
    }
    case "setReplicas": {
      const replicas = Math.max(1, Math.min(12, Math.round(action.replicas)));
      const spec = { ...state.spec, replicas };
      return { ...state, spec, state: initialState(spec) };
    }
    case "setStrategy": {
      const spec = {
        ...state.spec,
        maxSurge: Math.max(0, Math.min(4, action.maxSurge)),
        maxUnavailable: Math.max(0, Math.min(4, action.maxUnavailable)),
      };
      return { ...state, spec, state: initialState(spec) };
    }
    case "setReadinessTicks": {
      const spec = { ...state.spec, readinessTicks: Math.max(1, Math.min(10, action.ticks)) };
      return { ...state, spec, state: initialState(spec) };
    }
    case "setReadyAfterStart": {
      const spec = { ...state.spec, readyAfterStart: action.ready };
      return { ...state, spec, state: initialState(spec) };
    }
    case "setResource": {
      const resources = { ...state.resources, [action.field]: action.value };
      return { ...state, resources, validation: validateResources(resources) };
    }
    case "step": {
      if (state.state.status === "complete") return state;
      return { ...state, state: tick(state.spec, state.state) };
    }
    case "runAll": {
      return { ...state, state: runRollout(state.spec) };
    }
    case "rollback": {
      // Undo: rerun the rollout with the roles of the images swapped, starting fresh.
      const spec: DeploymentSpec = {
        ...state.spec,
        image: state.spec.newImage,
        newImage: state.spec.image,
        readyAfterStart: true,
      };
      return { ...state, spec, state: initialState(spec), scenario: "rollback" };
    }
    case "reset":
      return initKubeLab();
    default:
      return state;
  }
}

export function useKubeLab() {
  return useReducer(reducer, undefined, initKubeLab);
}
