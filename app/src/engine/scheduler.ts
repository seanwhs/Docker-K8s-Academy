// Deterministic scheduler (KubeLab): first-fit placement of pods onto nodes
// by resource requests, exactly the filter phase Chapter 6 describes.
import { parseCpu, parseMemory } from "./resources.js";

export interface NodeSpec {
  name: string;
  cpuMillicores: number;
  memoryBytes: number;
  labels: Record<string, string>;
}

export interface PodRequest {
  id: string;
  cpuMillicores: number;
  memoryBytes: number;
  selector?: { key: string; value: string }; // nodeSelector
}

export interface Placement {
  podId: string;
  nodeName: string | null;
  reason: string;
}

export interface NodeRuntime extends NodeSpec {
  usedCpu: number;
  usedMemory: number;
  pods: string[];
}

export function createNodes(specs: NodeSpec[]): NodeRuntime[] {
  return specs.map(s => ({ ...s, usedCpu: 0, usedMemory: 0, pods: [] }));
}

/** Schedule pods in order; unschedulable pods stay Pending with the reason. */
export function schedule(nodes: NodeRuntime[], pods: PodRequest[]): Placement[] {
  const placements: Placement[] = [];
  for (const pod of pods) {
    const candidate = nodes.find(n => {
      if (pod.selector && n.labels[pod.selector.key] !== pod.selector.value) return false;
      return n.usedCpu + pod.cpuMillicores <= n.cpuMillicores && n.usedMemory + pod.memoryBytes <= n.memoryBytes;
    });
    if (candidate) {
      candidate.usedCpu += pod.cpuMillicores;
      candidate.usedMemory += pod.memoryBytes;
      candidate.pods.push(pod.id);
      placements.push({ podId: pod.id, nodeName: candidate.name, reason: "fits: requests reserved" });
    } else {
      const fitIssue = nodes.every(n => pod.selector && n.labels[pod.selector?.key] !== pod.selector?.value)
        ? "no node matches nodeSelector labels"
        : "insufficient cpu/memory on all nodes";
      placements.push({ podId: pod.id, nodeName: null, reason: `Pending: ${fitIssue}` });
    }
  }
  return placements;
}

/** Convenience: parse a pod's request strings through the shared parsers. */
export function makePodRequest(id: string, cpu: string, memory: string, selector?: { key: string; value: string }): PodRequest | { error: string } {
  const c = parseCpu(cpu);
  const m = parseMemory(memory);
  if (!c.ok) return { error: c.error };
  if (!m.ok) return { error: m.error };
  return { id, cpuMillicores: c.millicores, memoryBytes: m.bytes, selector };
}
